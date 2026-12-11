// Prüft alle Lektionen gegen schema/lesson.schema.json und alle Spickzettel gegen
// schema/spickzettel.schema.json und führt inhaltliche Prüfungen durch,
// die ein JSON-Schema nicht ausdrücken kann. Beendet sich mit Code 1 bei Fehlern (CI schlägt fehl).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv from 'ajv';
import { bericht as qualitaetsBericht, pruefeKonfig, schrittTypenAusSchema, striktVerstoesse } from './lernqualitaet-regeln.mjs';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const CONTENT = join(ROOT, 'content');
const SPICKZETTEL = join(CONTENT, 'spickzettel');
const schema = JSON.parse(readFileSync(join(ROOT, 'schema', 'lesson.schema.json'), 'utf8'));
const spickSchema = JSON.parse(readFileSync(join(ROOT, 'schema', 'spickzettel.schema.json'), 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: false });
const validate = ajv.compile(schema);
const validateSpick = ajv.compile(spickSchema);

const fehler = [];
const warnungen = [];
const melde = (datei, text) => fehler.push(`${datei}: ${text}`);
const warne = (datei, text) => warnungen.push(`${datei}: ${text}`);

function lesen(pfad) {
  try {
    return JSON.parse(readFileSync(pfad, 'utf8'));
  } catch (e) {
    melde(relative(ROOT, pfad), `kein gültiges JSON (${e.message})`);
    return undefined;
  }
}

/** Alle Texte eines Objekts rekursiv einsammeln (für Rechtschreib-Prüfungen). */
function texte(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach((y) => texte(y, out));
  else if (x && typeof x === 'object') Object.values(x).forEach((y) => texte(y, out));
  return out;
}

const MARKE = '{{?}}';
const woerter = (...t) => t.filter(Boolean).join(' ').split(/\s+/).filter(Boolean).length;

function schemaFehler(datei, fehlerListe) {
  for (const e of fehlerListe ?? []) {
    if (e.keyword === 'if') continue; // Folgefehler der Typ-Unterscheidung
    melde(datei, `Schema: ${e.instancePath || '/'} ${e.message}${e.params?.additionalProperty ? ` (${e.params.additionalProperty})` : ''}`);
  }
}

function pruefeCode(datei, ort, code) {
  if (!code?.anmerkungen) return;
  for (const a of code.anmerkungen) if (a.zeile > code.zeilen.length) melde(datei, `${ort}: Anmerkung für Zeile ${a.zeile}, der Code hat nur ${code.zeilen.length} Zeilen`);
}
const zaehle = (s, t) => s.split(t).length - 1;

function pruefeSchritt(datei, s, i) {
  const ort = `Schritt ${i + 1} (${s.typ})`;
  const auswahl = ['multiple-choice', 'code-lesen', 'terminal-deuten'];
  if (auswahl.includes(s.typ)) {
    const k = Array.isArray(s.korrekt) ? s.korrekt : [s.korrekt];
    for (const idx of k) if (idx >= s.optionen.length) melde(datei, `${ort}: korrekt=${idx} liegt ausserhalb der ${s.optionen.length} Optionen`);
    if (s.begruendungen && s.begruendungen.length !== s.optionen.length) {
      melde(datei, `${ort}: begruendungen (${s.begruendungen.length}) muss gleich viele Einträge haben wie optionen (${s.optionen.length})`);
    }
    if (k.length === s.optionen.length) melde(datei, `${ort}: alle Optionen sind korrekt – das ist keine Übung`);
  }
  pruefeCode(datei, ort, s.code);
  if (s.typ === 'fehler-finden' && s.fehlerZeile > s.code.zeilen.length) {
    melde(datei, `${ort}: fehlerZeile ${s.fehlerZeile} existiert nicht (Code hat ${s.code.zeilen.length} Zeilen)`);
  }
  if (s.typ === 'lueckentext') {
    const quelle = s.code ? s.code.zeilen.join('\n') : s.text ?? '';
    const n = zaehle(quelle, MARKE);
    if (n !== s.luecken.length) melde(datei, `${ort}: ${n} Lücken (${MARKE}) im Text, aber ${s.luecken.length} Einträge in luecken`);
    if (s.auswahl) {
      for (const [j, l] of s.luecken.entries()) {
        if (!l.loesungen.some((x) => s.auswahl.includes(x))) melde(datei, `${ort}: Lösung für Lücke ${j + 1} fehlt in auswahl`);
      }
      const benoetigt = s.luecken.map((l) => l.loesungen.find((x) => s.auswahl.includes(x)));
      for (const w of new Set(benoetigt)) {
        if (benoetigt.filter((x) => x === w).length > s.auswahl.filter((x) => x === w).length) {
          melde(datei, `${ort}: Baustein "${w}" wird mehrfach gebraucht, kommt in auswahl aber zu selten vor`);
        }
      }
    }
  }
  if (s.typ === 'erklaeren') {
    // Kurz und einzeln prüfbar: Nur so kann sich der Lernende ehrlich Punkt für Punkt bewerten (ADR 0011).
    for (const [j, k] of s.kernpunkte.entries()) {
      const n = woerter(k);
      if (n > 15) melde(datei, `${ort}: Kernpunkt ${j + 1} hat ${n} Wörter (höchstens 15) – in zwei Punkte teilen oder kürzen`);
    }
    const n = woerter(s.musterantwort);
    if (n > 80) melde(datei, `${ort}: Musterantwort hat ${n} Wörter (höchstens 80)`);
  }
  if (s.typ === 'zuordnen') {
    const rechts = s.paare.map((p) => p.rechts);
    const links = s.paare.map((p) => p.links);
    if (new Set(rechts).size !== rechts.length || new Set(links).size !== links.length) melde(datei, `${ort}: Paare müssen eindeutig sein`);
  }
}

function pruefeLektion(pfad) {
  const datei = relative(ROOT, pfad);
  const l = lesen(pfad);
  if (!l) return undefined;
  if (!validate(l)) {
    schemaFehler(datei, validate.errors);
    return l;
  }
  if (basename(pfad, '.json') !== l.id) melde(datei, `Dateiname muss der id entsprechen (${l.id}.json)`);
  const ordner = basename(join(pfad, '..'));
  if (ordner !== `phase-${l.phase}`) melde(datei, `liegt in ${ordner}, gehört aber zu phase-${l.phase}`);
  if (!l.id.startsWith(`p${l.phase}-`)) melde(datei, `id ${l.id} passt nicht zu phase ${l.phase}`);

  const interaktiv = l.schritte.filter((s) => s.typ !== 'erklaerung').length;
  if (interaktiv * 2 < l.schritte.length) melde(datei, `nur ${interaktiv} von ${l.schritte.length} Schritten sind Übungen (mindestens die Hälfte nötig)`);
  l.schritte.forEach((s, i) => pruefeSchritt(datei, s, i));

  const ids = l.schritte.map((s) => s.id).filter(Boolean);
  if (new Set(ids).size !== ids.length) melde(datei, 'Schritt-ids müssen innerhalb der Lektion eindeutig sein');

  // Schweizer Rechtschreibung: kein ß.
  for (const t of texte(l)) if (t.includes('ß')) melde(datei, `enthält "ß" (Schweizer Rechtschreibung verwendet "ss"): "${t.slice(0, 60)}…"`);

  const lang = l.schritte.filter((s) => s.typ === 'erklaerung' && s.text.split(/\s+/).length > 140);
  if (lang.length) warne(datei, `${lang.length} Erklärung(en) mit mehr als 140 Wörtern – kürzer fassen?`);

  if (l.theorie) {
    const t = l.theorie;
    pruefeCode(datei, 'theorie', t.code);
    const n = woerter(t.warum, t.kern, t.merksatz);
    if (n > 220) warne(datei, `Theorie hat ${n} Wörter (empfohlen: höchstens 220) – kürzer fassen?`);
    if (t.tabelle) {
      for (const [j, z] of t.tabelle.zeilen.entries()) {
        if (z.length !== t.tabelle.kopf.length) melde(datei, `theorie.tabelle: Zeile ${j + 1} hat ${z.length} Zellen, der Kopf ${t.tabelle.kopf.length}`);
      }
    }
  }
  return l;
}

function alleDateien(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? alleDateien(p) : [p];
  });
}

// --- Lektionen (ohne content/spickzettel)
const lektionsDateien = alleDateien(CONTENT).filter((p) =>
  p.endsWith('.json') && basename(p) !== 'curriculum.json' && !p.startsWith(SPICKZETTEL + sep));
const lektionen = new Map();
for (const p of lektionsDateien) {
  const l = pruefeLektion(p);
  if (!l?.id) continue;
  if (lektionen.has(l.id)) melde(relative(ROOT, p), `doppelte id ${l.id}`);
  lektionen.set(l.id, l);
}

// --- Curriculum
const curriculum = lesen(join(CONTENT, 'curriculum.json'));
const imCurriculum = new Set();
if (curriculum) {
  if (!Array.isArray(curriculum.phasen)) melde('content/curriculum.json', 'phasen fehlt');
  for (const phase of curriculum.phasen ?? []) {
    for (const modul of phase.module ?? []) {
      if (!/^\d{1,2}\.\d{1,2}$/.test(modul.id ?? '')) melde('content/curriculum.json', `Modul-id "${modul.id}" muss die Form "1.2" haben`);
      for (const id of modul.lektionen ?? []) {
        if (imCurriculum.has(id)) melde('content/curriculum.json', `Lektion ${id} kommt mehrfach vor`);
        imCurriculum.add(id);
        const l = lektionen.get(id);
        if (!l) {
          melde('content/curriculum.json', `Lektion ${id} hat keine Datei content/phase-${phase.nummer}/${id}.json`);
          continue;
        }
        if (l.phase !== phase.nummer) melde('content/curriculum.json', `Lektion ${id} steht in Phase ${phase.nummer}, hat aber phase=${l.phase}`);
        if (!l.modul.startsWith(`${modul.id} `)) melde(`content/phase-${l.phase}/${id}.json`, `modul "${l.modul}" passt nicht zum Curriculum-Modul ${modul.id}`);
      }
    }
  }
  for (const t of texte(curriculum)) if (t.includes('ß')) melde('content/curriculum.json', `enthält "ß": "${t.slice(0, 60)}"`);
}
for (const id of lektionen.keys()) if (!imCurriculum.has(id)) melde(`${id}.json`, 'ist nicht im Curriculum eingetragen');

// --- Spickzettel
const spickzettel = new Map();
const spickDateien = existsSync(SPICKZETTEL) ? alleDateien(SPICKZETTEL).filter((p) => p.endsWith('.json')) : [];
for (const p of spickDateien) {
  const datei = relative(ROOT, p);
  const z = lesen(p);
  if (!z) continue;
  if (!validateSpick(z)) {
    schemaFehler(datei, validateSpick.errors);
    continue;
  }
  if (basename(p, '.json') !== z.id) melde(datei, `Dateiname muss der id entsprechen (${z.id}.json)`);
  if (spickzettel.has(z.id)) melde(datei, `doppelte id ${z.id}`);
  spickzettel.set(z.id, z);

  const ids = z.eintraege.map((e) => e.id);
  const eintragIds = new Set(ids);
  for (const id of new Set(ids)) if (ids.filter((x) => x === id).length > 1) melde(datei, `Eintrag-id "${id}" kommt mehrfach vor`);
  for (const e of z.eintraege) {
    const ort = `Eintrag "${e.id}"`;
    pruefeCode(datei, ort, e.code);
    for (const v of e.verwandt ?? []) {
      if (!eintragIds.has(v)) melde(datei, `${ort}: verwandt "${v}" gibt es in diesem Spickzettel nicht`);
      if (v === e.id) melde(datei, `${ort}: ist mit sich selbst verwandt`);
    }
    for (const l of e.lektionen ?? []) if (!lektionen.has(l)) melde(datei, `${ort}: Lektion ${l} existiert nicht`);
  }
  for (const [j, zeile] of (z.entscheidung?.zeilen ?? []).entries()) {
    if (zeile.eintrag && !eintragIds.has(zeile.eintrag)) melde(datei, `entscheidung, Zeile ${j + 1}: Eintrag "${zeile.eintrag}" gibt es nicht`);
  }
  for (const t of texte(z)) if (t.includes('ß')) melde(datei, `enthält "ß" (Schweizer Rechtschreibung verwendet "ss"): "${t.slice(0, 60)}…"`);
}

// Verweise aus der Theorie auf Spickzettel
let mitTheorie = 0;
for (const l of lektionen.values()) {
  if (!l.theorie) continue;
  mitTheorie++;
  for (const id of l.theorie.spickzettel ?? []) {
    if (!spickzettel.has(id)) melde(`content/phase-${l.phase}/${l.id}.json`, `theorie.spickzettel: Spickzettel "${id}" existiert nicht (content/spickzettel/${id}.json)`);
  }
}

// --- Qualitätsregeln (scripts/lernqualitaet-regeln.mjs, ADR 0013)
// Strikte Phasen: jeder Verstoss ist ein Fehler. Übrige Phasen: eine Warnzeile pro Phase.
const QUALITAET_KONFIG = 'scripts/lernqualitaet.json';
const qualitaetKonfig = lesen(join(ROOT, QUALITAET_KONFIG));
let striktePhasen = 0;
if (qualitaetKonfig) {
  const konfigFehler = pruefeKonfig(qualitaetKonfig);
  for (const f of konfigFehler) melde(QUALITAET_KONFIG, f);
  if (!konfigFehler.length) {
    for (const [i, a] of qualitaetKonfig.ausnahmen.entries()) {
      if (!lektionen.has(a.lektion)) melde(QUALITAET_KONFIG, `ausnahmen[${i}]: Lektion ${a.lektion} existiert nicht`);
    }
    const q = qualitaetsBericht([...lektionen.values()], qualitaetKonfig, { schrittTypen: schrittTypenAusSchema(schema) });
    striktePhasen = qualitaetKonfig.strikt.length;
    for (const v of striktVerstoesse(q)) melde('Qualität', v);
    for (const p of q.phasen) {
      if (!p.strikt && p.anzahl) warne(`Phase ${p.phase}`, `${p.anzahl} Qualitätshinweise, \`npm run lernqualitaet -- --phase ${p.phase}\``);
    }
  }
}

// --- Ausgabe
for (const w of warnungen) console.warn(`⚠ ${w}`);
if (fehler.length) {
  for (const f of fehler) console.error(`✗ ${f}`);
  console.error(`\n${fehler.length} Fehler in den Inhalten.`);
  process.exit(1);
}
const anzahlEintraege = [...spickzettel.values()].reduce((n, z) => n + z.eintraege.length, 0);
console.log(`✓ ${lektionen.size} Lektionen (${mitTheorie} mit Theorie), ${spickzettel.size} Spickzettel (${anzahlEintraege} Einträge) und Curriculum sind gültig, Qualität: ${striktePhasen} ${striktePhasen === 1 ? 'Phase' : 'Phasen'} strikt.`);
