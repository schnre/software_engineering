// Messbare Qualitätsregeln für Übungen (ADR 0013).
// Reine Logik ohne Dateizugriff: Das Mess-Skript (scripts/lernqualitaet.mjs), der
// Validator (scripts/validate-content.mjs) und die Tests (tests/lernqualitaet.test.ts)
// verwenden dieselben Funktionen.

/** Kennung, Kurzbeschreibung und Ebene (schritt, lektion oder phase) jeder Regel. */
export const REGELN = [
  { kennung: 'Q-LAENGE', ebene: 'schritt', beschreibung: 'Richtige Option höchstens laengeFaktor-mal so lang wie die falschen im Schnitt (Einfachauswahl)' },
  { kennung: 'Q-LAENGE-LEKTION', ebene: 'lektion', beschreibung: 'Richtige Option höchstens in der Hälfte der Einfachauswahl-Übungen einer Lektion die längste' },
  { kennung: 'Q-FEST', ebene: 'lektion', beschreibung: 'Bei fester Reihenfolge nicht immer dieselbe Position; phasenweit höchstens 50 % mit korrekt: 0' },
  { kennung: 'Q-BEGRUENDUNG', ebene: 'schritt', beschreibung: 'Begründung jeder richtigen Option mit mindestens begruendungMinWoerter Wörtern' },
  { kennung: 'Q-THEORIE', ebene: 'lektion', beschreibung: 'Lektion hat theorie' },
  { kennung: 'Q-TIPP', ebene: 'schritt', beschreibung: 'code-lesen, fehler-finden, lueckentext und erklaeren haben einen hinweis' },
  { kennung: 'Q-ERKLAEREN', ebene: 'lektion', beschreibung: 'Lektion hat mindestens eine Übung vom Typ erklaeren (übersprungen, solange das Schema den Typ nicht kennt)' },
  { kennung: 'Q-BAUSTEINE', ebene: 'schritt', beschreibung: 'Lückentext mit auswahl hat mindestens einen Baustein mehr als Lücken' },
];
export const KENNUNGEN = REGELN.map((r) => r.kennung);

export const STANDARD_KONFIG = Object.freeze({
  laengeFaktor: 1.4,
  begruendungMinWoerter: 8,
  strikt: [],
  ausnahmen: [],
});

const AUSWAHL = new Set(['multiple-choice', 'code-lesen', 'terminal-deuten']);
const MIT_TIPP = new Set(['code-lesen', 'fehler-finden', 'lueckentext', 'erklaeren']);

/** Länge in Zeichen ohne Markdown-Zeichen (Backticks, Sternchen, Link-Syntax). */
export function textLaenge(text) {
  return String(text ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*]/g, '')
    .trim().length;
}

export const woerter = (text) => String(text ?? '').split(/\s+/).filter(Boolean).length;

const istAuswahl = (s) => AUSWAHL.has(s?.typ) && Array.isArray(s.optionen);
const korrekteListe = (k) => (Array.isArray(k) ? k : [k]);
/** Einfachauswahl: genau eine richtige Option. Liefert deren Index oder undefined. */
export function einfachKorrekt(s) {
  if (!istAuswahl(s)) return undefined;
  const k = korrekteListe(s.korrekt);
  return k.length === 1 && Number.isInteger(k[0]) && k[0] < s.optionen.length ? k[0] : undefined;
}
const istUebung = (s) => s && s.typ !== 'erklaerung';

/** Ist die richtige Option die (eindeutig) längste? Bei Gleichstand nein. */
export function richtigeIstLaengste(s) {
  const k = einfachKorrekt(s);
  if (k === undefined) return false;
  const l = s.optionen.map(textLaenge);
  return l.every((x, i) => i === k || x < l[k]);
}

/** Prüft die Konfiguration (scripts/lernqualitaet.json). Liefert Fehlermeldungen. */
export function pruefeKonfig(k) {
  const f = [];
  if (!k || typeof k !== 'object') return ['Konfiguration muss ein Objekt sein'];
  if (typeof k.laengeFaktor !== 'number' || !(k.laengeFaktor >= 1)) f.push('laengeFaktor muss eine Zahl ≥ 1 sein');
  if (!Number.isInteger(k.begruendungMinWoerter) || k.begruendungMinWoerter < 1) f.push('begruendungMinWoerter muss eine ganze Zahl ≥ 1 sein');
  if (!Array.isArray(k.strikt) || !k.strikt.every((p) => Number.isInteger(p) && p >= 1)) f.push('strikt muss eine Liste von Phasennummern sein');
  if (!Array.isArray(k.ausnahmen)) f.push('ausnahmen muss eine Liste sein');
  for (const [i, a] of (Array.isArray(k.ausnahmen) ? k.ausnahmen : []).entries()) {
    const ort = `ausnahmen[${i}]`;
    if (typeof a?.lektion !== 'string' || !a.lektion) f.push(`${ort}: lektion fehlt`);
    if (!KENNUNGEN.includes(a?.regel)) f.push(`${ort}: unbekannte regel "${a?.regel}" (erlaubt: ${KENNUNGEN.join(', ')})`);
    if (a?.schritt !== undefined && !(Number.isInteger(a.schritt) && a.schritt >= 1)) f.push(`${ort}: schritt muss eine Schrittnummer ab 1 sein`);
    if (typeof a?.grund !== 'string' || !a.grund.trim()) f.push(`${ort}: grund fehlt – jede Ausnahme braucht eine Begründung`);
  }
  return f;
}

/** Liest die Schritt-Typen aus dem Lektions-Schema (für Q-ERKLAEREN). */
export function schrittTypenAusSchema(schema) {
  return new Set(schema?.definitions?.schritt?.properties?.typ?.enum ?? []);
}

function ausnahmeFinder(konfig, genutzt) {
  const liste = konfig.ausnahmen ?? [];
  return (lektion, regel, schritt) => {
    const i = liste.findIndex((a) => a.lektion === lektion && a.regel === regel && (a.schritt === undefined || a.schritt === schritt));
    if (i < 0) return false;
    genutzt?.add(i);
    return true;
  };
}

/**
 * Prüft eine Lektion. Schrittnummern beginnen bei 1 (wie im Validator).
 * @param optionen.schrittTypen Menge der Schritt-Typen aus dem Schema; ohne "erklaeren" wird Q-ERKLAEREN übersprungen.
 * @param optionen.ausgenommen interne Funktion (lektion, regel, schritt) => boolean
 * @returns Liste von { regel, lektion, phase, schritt?, text }
 */
export function pruefeLektion(l, konfig = STANDARD_KONFIG, optionen = {}) {
  const aus = optionen.ausgenommen ?? ausnahmeFinder(konfig);
  const erklaerenBekannt = optionen.schrittTypen?.has('erklaeren') ?? false;
  const v = [];
  const melde = (regel, text, schritt) => {
    if (aus(l.id, regel, schritt)) return;
    v.push({ regel, lektion: l.id, phase: l.phase, ...(schritt ? { schritt } : {}), text });
  };
  const schritte = Array.isArray(l.schritte) ? l.schritte : [];

  schritte.forEach((s, i) => {
    const nr = i + 1;
    const k = einfachKorrekt(s);
    if (k !== undefined && s.optionen.length > 1) {
      const laengen = s.optionen.map(textLaenge);
      const falsch = laengen.filter((_, j) => j !== k);
      const schnitt = falsch.reduce((a, b) => a + b, 0) / falsch.length;
      if (laengen[k] > konfig.laengeFaktor * schnitt) {
        melde('Q-LAENGE', `richtige Option ${laengen[k]} Zeichen, falsche im Schnitt ${schnitt.toFixed(0)} (Faktor ${(laengen[k] / (schnitt || 1)).toFixed(1).replace('.', ',')}, erlaubt ${String(konfig.laengeFaktor).replace('.', ',')})`, nr);
      }
    }
    if (istAuswahl(s)) {
      for (const j of korrekteListe(s.korrekt)) {
        const b = s.begruendungen?.[j];
        const n = woerter(b);
        const nurRichtig = /^\s*richtig[.!]?\s*$/i.test(b ?? '');
        if (n < konfig.begruendungMinWoerter || nurRichtig) {
          melde('Q-BEGRUENDUNG', b ? `Begründung zur richtigen Option (Index ${j}) hat ${n} Wörter („${String(b).slice(0, 40)}“), mindestens ${konfig.begruendungMinWoerter} nötig` : `Begründung zur richtigen Option (Index ${j}) fehlt`, nr);
        }
      }
    }
    if (MIT_TIPP.has(s?.typ) && !(typeof s.hinweis === 'string' && s.hinweis.trim())) melde('Q-TIPP', `${s.typ} ohne hinweis`, nr);
    if (s?.typ === 'lueckentext' && Array.isArray(s.auswahl) && Array.isArray(s.luecken) && s.auswahl.length < s.luecken.length + 1) {
      melde('Q-BAUSTEINE', `${s.auswahl.length} Bausteine für ${s.luecken.length} Lücken – mindestens ${s.luecken.length + 1} nötig (Ablenker)`, nr);
    }
  });

  // Q-LAENGE-LEKTION: ab zwei Einfachauswahl-Übungen; eine einzelne deckt Q-LAENGE ab.
  const einfach = schritte.map((s, i) => [s, i + 1]).filter(([s, nr]) => einfachKorrekt(s) !== undefined && !aus(l.id, 'Q-LAENGE-LEKTION', nr));
  if (einfach.length >= 2) {
    const laengste = einfach.filter(([s]) => richtigeIstLaengste(s));
    if (laengste.length * 2 > einfach.length) {
      melde('Q-LAENGE-LEKTION', `richtige Option ist in ${laengste.length} von ${einfach.length} Einfachauswahl-Übungen die längste (Schritte ${laengste.map(([, nr]) => nr).join(', ')})`);
    }
  }

  // Q-FEST (Lektion): mindestens zwei feste Übungen, alle mit derselben richtigen Position.
  const fest = schritte.map((s, i) => [s, i + 1]).filter(([s, nr]) => istAuswahl(s) && s.fest === true && !aus(l.id, 'Q-FEST', nr));
  if (fest.length >= 2) {
    const positionen = new Set(fest.map(([s]) => korrekteListe(s.korrekt).slice().sort((a, b) => a - b).join(',')));
    if (positionen.size === 1) {
      melde('Q-FEST', `alle ${fest.length} Übungen mit fester Reihenfolge (Schritte ${fest.map(([, nr]) => nr).join(', ')}) haben die richtige Option an Position ${[...positionen][0].split(',').map((x) => String.fromCharCode(65 + Number(x))).join('+')}`);
    }
  }

  if (!l.theorie) melde('Q-THEORIE', 'Lektion hat keine theorie');
  if (erklaerenBekannt && !schritte.some((s) => s?.typ === 'erklaeren')) melde('Q-ERKLAEREN', 'Lektion hat keine Übung vom Typ erklaeren');
  return v;
}

/** Phasenweite Regeln (Q-FEST: höchstens 50 % der festen Einfachauswahl-Übungen mit korrekt: 0). */
export function pruefePhase(phase, lektionen, konfig = STANDARD_KONFIG, optionen = {}) {
  const aus = optionen.ausgenommen ?? ausnahmeFinder(konfig);
  const fest = [];
  for (const l of lektionen) {
    (l.schritte ?? []).forEach((s, i) => {
      if (istAuswahl(s) && s.fest === true && einfachKorrekt(s) !== undefined && !aus(l.id, 'Q-FEST', i + 1)) fest.push(s);
    });
  }
  const null_ = fest.filter((s) => einfachKorrekt(s) === 0).length;
  if (fest.length >= 2 && null_ * 2 > fest.length) {
    return [{ regel: 'Q-FEST', phase, text: `Phase ${phase}: ${null_} von ${fest.length} Übungen mit fester Reihenfolge haben korrekt: 0 (höchstens 50 %)` }];
  }
  return [];
}

/**
 * Rate-Quoten in Prozent über alle Einfachauswahl-Übungen (Erwartungswerte).
 * Mehrfachauswahl zählt nicht mit: Keine der Strategien ist dort sinnvoll definiert.
 */
export function rateQuoten(lektionen) {
  let n = 0, laengste = 0, festA = 0, zufall = 0;
  for (const l of lektionen) {
    for (const s of l.schritte ?? []) {
      const k = einfachKorrekt(s);
      if (k === undefined) continue;
      n++;
      const anzahl = s.optionen.length;
      const laengen = s.optionen.map(textLaenge);
      const max = Math.max(...laengen);
      const gleich = laengen.filter((x) => x === max).length;
      if (laengen[k] === max) laengste += 1 / gleich;
      festA += s.fest ? (k === 0 ? 1 : 0) : 1 / anzahl;
      zufall += 1 / anzahl;
    }
  }
  const p = (x) => (n ? Math.round((1000 * x) / n) / 10 : 0);
  return { uebungen: n, laengste: p(laengste), festA: p(festA), zufall: p(zufall) };
}

/**
 * Gesamtbericht für alle übergebenen Lektionen.
 * @param optionen.schrittTypen siehe pruefeLektion
 * @param optionen.phase nur diese Phase auswerten
 */
export function bericht(alleLektionen, konfig = STANDARD_KONFIG, optionen = {}) {
  const genutzt = new Set();
  const ausgenommen = ausnahmeFinder(konfig, genutzt);
  const lektionen = alleLektionen.filter((l) => optionen.phase === undefined || l.phase === optionen.phase);
  const nachPhase = new Map();
  for (const l of lektionen) {
    if (!nachPhase.has(l.phase)) nachPhase.set(l.phase, []);
    nachPhase.get(l.phase).push(l);
  }
  const strikt = new Set(konfig.strikt ?? []);
  const leer = () => Object.fromEntries(KENNUNGEN.map((k) => [k, 0]));
  const phasen = [];
  const proLektion = [];
  const phasenVerstoesse = [];
  const summe = leer();

  for (const [phase, ls] of [...nachPhase.entries()].sort((a, b) => a[0] - b[0])) {
    const verstoesse = leer();
    let uebungen = 0, mitTipp = 0;
    for (const l of [...ls].sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))) {
      for (const s of l.schritte ?? []) {
        if (!istUebung(s)) continue;
        uebungen++;
        if (typeof s.hinweis === 'string' && s.hinweis.trim()) mitTipp++;
      }
      const v = pruefeLektion(l, konfig, { schrittTypen: optionen.schrittTypen, ausgenommen });
      for (const x of v) verstoesse[x.regel]++;
      if (v.length) proLektion.push({ lektion: l.id, phase, verstoesse: v.map(({ regel, schritt, text }) => ({ regel, ...(schritt ? { schritt } : {}), text })) });
    }
    const pv = pruefePhase(phase, ls, konfig, { ausgenommen });
    for (const x of pv) verstoesse[x.regel]++;
    phasenVerstoesse.push(...pv);
    for (const k of KENNUNGEN) summe[k] += verstoesse[k];
    const anzahl = Object.values(verstoesse).reduce((a, b) => a + b, 0);
    phasen.push({
      phase,
      strikt: strikt.has(phase),
      lektionen: ls.length,
      mitTheorie: ls.filter((l) => l.theorie).length,
      uebungen,
      mitTipp,
      verstoesse,
      anzahl,
      rateQuoten: rateQuoten(ls),
    });
  }

  return {
    konfig: { laengeFaktor: konfig.laengeFaktor, begruendungMinWoerter: konfig.begruendungMinWoerter, strikt: [...strikt] },
    erklaerenGeprueft: optionen.schrittTypen?.has('erklaeren') ?? false,
    phasen,
    lektionen: proLektion,
    phasenVerstoesse,
    ausnahmen: (konfig.ausnahmen ?? []).map((a, i) => ({ ...a, genutzt: genutzt.has(i) })),
    summe: { ...summe, gesamt: Object.values(summe).reduce((a, b) => a + b, 0) },
    rateQuoten: rateQuoten(lektionen),
  };
}

/** Alle Verstösse aus Phasen der Strikt-Liste, als lesbare Zeilen. */
export function striktVerstoesse(b) {
  const strikt = new Set(b.phasen.filter((p) => p.strikt).map((p) => p.phase));
  const zeilen = [];
  for (const l of b.lektionen) {
    if (!strikt.has(l.phase)) continue;
    for (const v of l.verstoesse) zeilen.push(`${l.lektion}${v.schritt ? `, Schritt ${v.schritt}` : ''}: ${v.regel} ${v.text}`);
  }
  for (const v of b.phasenVerstoesse) if (strikt.has(v.phase)) zeilen.push(`${v.regel} ${v.text}`);
  return zeilen;
}

const prozent = (teil, ganz) => (ganz ? `${Math.round((100 * teil) / ganz)} %` : '–');
const zahl = (x) => x.toFixed(1).replace('.', ',');

/** Textbericht für die Konsole. */
export function formatiereBericht(b) {
  const z = [];
  z.push('Lernqualität – Messung nach docs/lernqualitaet (ADR 0013)');
  z.push(`Schwellen: laengeFaktor ${b.konfig.laengeFaktor}, begruendungMinWoerter ${b.konfig.begruendungMinWoerter}, strikt: ${b.konfig.strikt.length ? b.konfig.strikt.join(', ') : 'keine'}`);
  if (!b.erklaerenGeprueft) z.push('Q-ERKLAEREN übersprungen: Das Schema kennt den Typ "erklaeren" noch nicht.');
  z.push('');
  z.push('Pro Phase (Theorie: Anteil Lektionen, Tipp: Anteil Übungen; danach Verstösse pro Regel)');
  const kopf = ['Phase', 'Lekt.', 'Theorie', 'Tipp', ...KENNUNGEN.map((k) => k.replace('Q-', '')), 'Summe'];
  const zeilen = b.phasen.map((p) => [`${p.phase}${p.strikt ? '*' : ''}`, p.lektionen, prozent(p.mitTheorie, p.lektionen), prozent(p.mitTipp, p.uebungen), ...KENNUNGEN.map((k) => p.verstoesse[k]), p.anzahl]);
  const summeVon = (f) => b.phasen.reduce((a, p) => a + f(p), 0);
  zeilen.push(['Summe', summeVon((p) => p.lektionen), prozent(summeVon((p) => p.mitTheorie), summeVon((p) => p.lektionen)),
    prozent(summeVon((p) => p.mitTipp), summeVon((p) => p.uebungen)), ...KENNUNGEN.map((k) => b.summe[k]), b.summe.gesamt]);
  const breite = kopf.map((k, i) => Math.max(k.length, ...zeilen.map((r) => String(r[i]).length)));
  const zeile = (r) => r.map((x, i) => (i === 0 ? String(x).padEnd(breite[i]) : String(x).padStart(breite[i]))).join('  ').trimEnd();
  z.push(zeile(kopf));
  for (const r of zeilen) z.push(zeile(r));
  if (b.phasen.some((p) => p.strikt)) z.push('* Phase ist strikt: Verstösse sind Fehler im Validator.');

  if (b.lektionen.length || b.phasenVerstoesse.length) {
    z.push('');
    z.push('Verstösse pro Lektion');
    for (const l of b.lektionen) {
      z.push(`${l.lektion}`);
      for (const v of l.verstoesse) z.push(`  ${v.schritt ? `Schritt ${v.schritt}` : 'Lektion'}: ${v.regel} – ${v.text}`);
    }
    for (const v of b.phasenVerstoesse) z.push(`Phase ${v.phase}: ${v.regel} – ${v.text}`);
  }

  z.push('');
  z.push(`Ausnahmen (${b.ausnahmen.length})`);
  if (!b.ausnahmen.length) z.push('  keine');
  for (const a of b.ausnahmen) z.push(`  ${a.lektion}${a.schritt ? `, Schritt ${a.schritt}` : ''}: ${a.regel} – ${a.grund}${a.genutzt ? '' : ' (nicht genutzt – noch nötig?)'}`);

  const r = b.rateQuoten;
  z.push('');
  z.push(`Rate-Quoten über ${r.uebungen} Einfachauswahl-Übungen (Erwartungswert)`);
  z.push(`  immer die längste Option:          ${zahl(r.laengste)} %`);
  z.push(`  bei fest immer A, sonst zufällig:  ${zahl(r.festA)} %`);
  z.push(`  Zufall:                            ${zahl(r.zufall)} %`);
  const abstand = r.laengste - r.zufall;
  z.push(`  Abstand „längste“ zu Zufall: ${zahl(abstand)} Prozentpunkte (Ziel: höchstens 10)`);
  return z.join('\n');
}
