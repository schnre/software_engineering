// Qualitätsregeln aus scripts/lernqualitaet-regeln.mjs (ADR 0013): Jede Regel mit einem
// minimalen Beispiel, das sie verletzt, und einem, das sie einhält; dazu Ausnahmen,
// Strikt-Liste, Konfiguration und Rate-Quoten.
import { describe, expect, it } from 'vitest';
import {
  bericht,
  pruefeKonfig,
  pruefeLektion,
  pruefePhase,
  rateQuoten,
  schrittTypenAusSchema,
  striktVerstoesse,
  textLaenge,
  type Konfig,
} from '../scripts/lernqualitaet-regeln.mjs';
import schema from '../schema/lesson.schema.json';

const konfig = (teil: Partial<Konfig> = {}): Konfig => ({ laengeFaktor: 1.4, begruendungMinWoerter: 8, strikt: [], ausnahmen: [], ...teil });
const GUT = 'Das stimmt, weil der Linker genau diese Symbole zusammenführt.';
const theorie = { warum: 'w', kern: 'k', merksatz: 'm' };

/** Einfachauswahl mit gleich langen Optionen und ausführlicher Begründung: verletzt keine Regel. */
function mc(teil: Record<string, unknown> = {}) {
  return {
    typ: 'multiple-choice',
    frage: 'Was macht der Linker?',
    optionen: ['Symbole auflösen', 'Makros ersetzen', 'Code optimieren'],
    korrekt: 0,
    erklaerung: 'e',
    begruendungen: [GUT, 'Nein.', 'Nein.'],
    ...teil,
  };
}

function lektion(schritte: unknown[], teil: Record<string, unknown> = {}) {
  return { id: 'p1-m1-l1', phase: 1, theorie, schritte, ...teil };
}

const regeln = (l: ReturnType<typeof lektion>, k = konfig(), typen?: Set<string>) =>
  pruefeLektion(l, k, { schrittTypen: typen }).map((v) => v.regel);

describe('textLaenge', () => {
  it('zählt Markdown-Zeichen nicht mit', () => {
    expect(textLaenge('`std::move` ist **nur** ein *Cast*')).toBe('std::move ist nur ein Cast'.length);
    expect(textLaenge('[cppreference](https://example.org)')).toBe('cppreference'.length);
  });
});

describe('Q-LAENGE', () => {
  it('meldet eine richtige Option, die deutlich länger ist als die falschen', () => {
    const l = lektion([mc({ optionen: ['Er löst alle offenen Symbole über alle Object-Files auf', 'Makros', 'Optimieren'] })]);
    expect(regeln(l)).toContain('Q-LAENGE');
  });
  it('lässt gleich lange Optionen und genau den Faktor durch', () => {
    expect(regeln(lektion([mc()]))).not.toContain('Q-LAENGE');
    // 14 Zeichen gegen 10 im Schnitt: genau 1,4-fach ist erlaubt.
    expect(regeln(lektion([mc({ optionen: ['aaaaaaaaaaaaaa', 'bbbbbbbbbb', 'cccccccccc'] })]))).not.toContain('Q-LAENGE');
    expect(regeln(lektion([mc({ optionen: ['aaaaaaaaaaaaaaa', 'bbbbbbbbbb', 'cccccccccc'] })]))).toContain('Q-LAENGE');
  });
  it('misst ohne Markdown-Zeichen', () => {
    expect(regeln(lektion([mc({ optionen: ['`a`', 'b', 'c'] })]))).not.toContain('Q-LAENGE');
  });
  it('gilt nicht für Mehrfachauswahl', () => {
    const l = lektion([mc({ optionen: ['eine sehr lange richtige Antwort', 'auch eine lange richtige', 'kurz'], korrekt: [0, 1], begruendungen: [GUT, GUT, 'Nein.'] })]);
    expect(regeln(l)).not.toContain('Q-LAENGE');
  });
  it('nutzt den Faktor aus der Konfiguration', () => {
    const l = lektion([mc({ optionen: ['aaaaaaaaaaaa', 'bbbbbbbbbb', 'cccccccccc'] })]);
    expect(regeln(l, konfig({ laengeFaktor: 1.1 }))).toContain('Q-LAENGE');
    expect(regeln(l)).not.toContain('Q-LAENGE');
  });
});

describe('Q-LAENGE-LEKTION', () => {
  const laengste = mc({ optionen: ['aaaaaaaaaaa', 'bbbbbbbbbb', 'cccccccccc'] });
  const kuerzer = mc({ optionen: ['aaaaaaaaa', 'bbbbbbbbbb', 'cccccccccc'] });
  it('meldet, wenn die richtige Option in mehr als der Hälfte die längste ist', () => {
    expect(regeln(lektion([laengste, laengste, kuerzer]))).toContain('Q-LAENGE-LEKTION');
  });
  it('erlaubt genau die Hälfte und zählt Gleichstand nicht als längste', () => {
    expect(regeln(lektion([laengste, kuerzer]))).not.toContain('Q-LAENGE-LEKTION');
    const gleich = mc({ optionen: ['aaaaaaaaaa', 'bbbbbbbbbb', 'cccccccccc'] });
    expect(regeln(lektion([gleich, gleich, gleich]))).not.toContain('Q-LAENGE-LEKTION');
  });
  it('braucht mindestens zwei Einfachauswahl-Übungen', () => {
    expect(regeln(lektion([laengste]))).not.toContain('Q-LAENGE-LEKTION');
  });
});

describe('Q-FEST', () => {
  it('meldet zwei feste Übungen mit derselben Position', () => {
    expect(regeln(lektion([mc({ fest: true }), mc({ fest: true })]))).toContain('Q-FEST');
  });
  it('lässt unterschiedliche Positionen und eine einzelne feste Übung durch', () => {
    const b = mc({ fest: true, korrekt: 1, begruendungen: ['Nein.', GUT, 'Nein.'] });
    expect(regeln(lektion([mc({ fest: true }), b]))).not.toContain('Q-FEST');
    expect(regeln(lektion([mc({ fest: true }), mc()]))).not.toContain('Q-FEST');
  });
  it('meldet phasenweit mehr als 50 % feste Übungen mit korrekt: 0', () => {
    const b = mc({ fest: true, korrekt: 1, begruendungen: ['Nein.', GUT, 'Nein.'] });
    const zuViel = [lektion([mc({ fest: true }), b], { id: 'p1-m1-l1' }), lektion([mc({ fest: true })], { id: 'p1-m1-l2' })];
    expect(pruefePhase(1, zuViel, konfig()).map((v) => v.regel)).toEqual(['Q-FEST']);
    const haelfte = [lektion([mc({ fest: true }), b])];
    expect(pruefePhase(1, haelfte, konfig())).toEqual([]);
  });
});

describe('Q-BEGRUENDUNG', () => {
  it('meldet fehlende, kurze und reine „Richtig.“-Begründungen', () => {
    expect(regeln(lektion([mc({ begruendungen: undefined })]))).toContain('Q-BEGRUENDUNG');
    expect(regeln(lektion([mc({ begruendungen: ['Richtig.', 'Nein.', 'Nein.'] })]))).toContain('Q-BEGRUENDUNG');
    expect(regeln(lektion([mc({ begruendungen: ['Ja, das ist so richtig.', 'Nein.', 'Nein.'] })]))).toContain('Q-BEGRUENDUNG');
  });
  it('lässt eine erklärende Begründung durch', () => {
    expect(regeln(lektion([mc()]))).not.toContain('Q-BEGRUENDUNG');
  });
  it('prüft bei Mehrfachauswahl jede richtige Option', () => {
    const l = lektion([mc({ korrekt: [0, 2], begruendungen: [GUT, 'Nein.', 'Richtig.'] })]);
    expect(pruefeLektion(l, konfig()).filter((v) => v.regel === 'Q-BEGRUENDUNG')).toHaveLength(1);
  });
});

describe('Q-THEORIE', () => {
  it('meldet eine Lektion ohne theorie', () => {
    expect(regeln(lektion([mc()], { theorie: undefined }))).toContain('Q-THEORIE');
    expect(regeln(lektion([mc()]))).not.toContain('Q-THEORIE');
  });
});

describe('Q-TIPP', () => {
  const fehler = { typ: 'fehler-finden', frage: 'f', code: { sprache: 'cpp', zeilen: ['int x;'] }, fehlerZeile: 1, erklaerung: 'e' };
  it('meldet Code- und Lückentext-Übungen ohne hinweis', () => {
    expect(regeln(lektion([fehler]))).toContain('Q-TIPP');
    expect(regeln(lektion([{ ...fehler, hinweis: '  ' }]))).toContain('Q-TIPP');
  });
  it('lässt Übungen mit hinweis und Typen ohne Tipp-Pflicht durch', () => {
    expect(regeln(lektion([{ ...fehler, hinweis: 'Wo wird x gelesen?' }]))).not.toContain('Q-TIPP');
    expect(regeln(lektion([mc()]))).not.toContain('Q-TIPP');
  });
});

describe('Q-ERKLAEREN', () => {
  const mitErklaeren = new Set(['multiple-choice', 'erklaeren']);
  it('wird übersprungen, solange das Schema den Typ nicht kennt', () => {
    expect(regeln(lektion([mc()]), konfig(), new Set(['multiple-choice']))).not.toContain('Q-ERKLAEREN');
    expect(regeln(lektion([mc()]))).not.toContain('Q-ERKLAEREN');
  });
  it('meldet eine Lektion ohne erklaeren, sobald der Typ existiert', () => {
    expect(regeln(lektion([mc()]), konfig(), mitErklaeren)).toContain('Q-ERKLAEREN');
    const erklaeren = { typ: 'erklaeren', frage: 'Warum?', kernpunkte: ['a', 'b'], musterantwort: 'm', hinweis: 'h' };
    expect(regeln(lektion([mc(), erklaeren]), konfig(), mitErklaeren)).not.toContain('Q-ERKLAEREN');
  });
  it('liest die Typen aus dem Lektions-Schema', () => {
    const typen = schrittTypenAusSchema(schema);
    expect(typen.has('multiple-choice')).toBe(true);
  });
});

describe('Q-BAUSTEINE', () => {
  const lt = (auswahl: string[]) => ({ typ: 'lueckentext', frage: 'f', text: '{{?}} und {{?}}', luecken: [{ loesungen: ['a'] }, { loesungen: ['b'] }], auswahl, erklaerung: 'e', hinweis: 'h' });
  it('meldet Lückentexte ohne Ablenker', () => {
    expect(regeln(lektion([lt(['a', 'b'])]))).toContain('Q-BAUSTEINE');
  });
  it('lässt einen Ablenker und Lückentexte ohne auswahl durch', () => {
    expect(regeln(lektion([lt(['a', 'b', 'c'])]))).not.toContain('Q-BAUSTEINE');
    const { auswahl: _, ...frei } = lt([]);
    expect(regeln(lektion([frei]))).not.toContain('Q-BAUSTEINE');
  });
});

describe('Ausnahmen', () => {
  const zweiFest = lektion([mc(), mc({ fest: true }), mc({ fest: true })]);
  it('mit Schritt nehmen den Schritt aus der Regel heraus', () => {
    const k = konfig({ ausnahmen: [{ lektion: 'p1-m1-l1', schritt: 3, regel: 'Q-FEST', grund: 'Zahlenwerte, natürliche Reihenfolge' }] });
    expect(regeln(zweiFest)).toContain('Q-FEST');
    expect(regeln(zweiFest, k)).not.toContain('Q-FEST');
  });
  it('ohne Schritt gelten für die ganze Lektion, aber nur für die genannte Regel', () => {
    const l = lektion([mc({ begruendungen: ['Richtig.', 'x', 'y'] })], { theorie: undefined });
    const k = konfig({ ausnahmen: [{ lektion: 'p1-m1-l1', regel: 'Q-THEORIE', grund: 'Einstiegslektion' }] });
    expect(regeln(l, k)).toEqual(['Q-BEGRUENDUNG']);
  });
  it('gelten nur für die genannte Lektion und den genannten Schritt', () => {
    const k = konfig({ ausnahmen: [{ lektion: 'p1-m1-l2', regel: 'Q-THEORIE', grund: 'g' }, { lektion: 'p1-m1-l1', schritt: 2, regel: 'Q-BEGRUENDUNG', grund: 'g' }] });
    const l = lektion([mc({ begruendungen: ['Richtig.', 'x', 'y'] })], { theorie: undefined });
    expect(regeln(l, k).sort()).toEqual(['Q-BEGRUENDUNG', 'Q-THEORIE']);
  });
  it('werden im Bericht separat und mit Nutzung aufgeführt', () => {
    const k = konfig({ ausnahmen: [
      { lektion: 'p1-m1-l1', schritt: 3, regel: 'Q-FEST', grund: 'genutzt' },
      { lektion: 'p1-m1-l1', regel: 'Q-THEORIE', grund: 'ungenutzt' },
    ] });
    const b = bericht([zweiFest], k);
    expect(b.ausnahmen.map((a) => [a.grund, a.genutzt])).toEqual([['genutzt', true], ['ungenutzt', false]]);
    expect(b.summe['Q-FEST']).toBe(0);
  });
  it('brauchen einen Grund und eine bekannte Regel', () => {
    expect(pruefeKonfig(konfig({ ausnahmen: [{ lektion: 'p1-m1-l1', regel: 'Q-FEST', grund: ' ' }] }))).toHaveLength(1);
    expect(pruefeKonfig(konfig({ ausnahmen: [{ lektion: 'p1-m1-l1', regel: 'Q-UNBEKANNT', grund: 'g' }] }))).toHaveLength(1);
    expect(pruefeKonfig(konfig({ ausnahmen: [{ lektion: 'p1-m1-l1', schritt: 0, regel: 'Q-FEST', grund: 'g' }] }))).toHaveLength(1);
    expect(pruefeKonfig(konfig())).toEqual([]);
  });
});

describe('Strikt-Liste', () => {
  const p1 = lektion([mc()], { theorie: undefined });
  const p2 = lektion([mc()], { id: 'p2-m1-l1', phase: 2, theorie: undefined });
  it('macht nur Verstösse strikter Phasen zu Fehlern', () => {
    expect(striktVerstoesse(bericht([p1, p2], konfig()))).toEqual([]);
    const v = striktVerstoesse(bericht([p1, p2], konfig({ strikt: [2] })));
    expect(v).toHaveLength(1);
    expect(v[0]).toContain('p2-m1-l1');
    expect(v[0]).toContain('Q-THEORIE');
  });
  it('ist leer, wenn die strikte Phase sauber ist', () => {
    expect(striktVerstoesse(bericht([lektion([mc()]), p2], konfig({ strikt: [1] })))).toEqual([]);
  });
  it('enthält auch phasenweite Verstösse', () => {
    const l = lektion([mc({ fest: true })]);
    const l2 = lektion([mc({ fest: true })], { id: 'p1-m1-l2' });
    expect(striktVerstoesse(bericht([l, l2], konfig({ strikt: [1] })))).toEqual([expect.stringContaining('Q-FEST')]);
  });
  it('lehnt ungültige Phasennummern ab', () => {
    expect(pruefeKonfig(konfig({ strikt: [0] }))).toHaveLength(1);
  });
});

describe('Bericht und Rate-Quoten', () => {
  it('zählt pro Phase Lektionen, Theorie, Tipps und Verstösse', () => {
    const b = bericht([lektion([mc(), { typ: 'erklaerung', text: 't' }]), lektion([mc({ hinweis: 'h' })], { id: 'p1-m1-l2', theorie: undefined })], konfig());
    expect(b.phasen).toHaveLength(1);
    expect(b.phasen[0]).toMatchObject({ phase: 1, lektionen: 2, mitTheorie: 1, uebungen: 2, mitTipp: 1, anzahl: 1 });
    expect(b.lektionen).toEqual([{ lektion: 'p1-m1-l2', phase: 1, verstoesse: [expect.objectContaining({ regel: 'Q-THEORIE' })] }]);
  });
  it('filtert auf eine Phase', () => {
    const b = bericht([lektion([mc()]), lektion([mc()], { id: 'p2-m1-l1', phase: 2 })], konfig(), { phase: 2 });
    expect(b.phasen.map((p) => p.phase)).toEqual([2]);
  });
  it('berechnet die Erwartungswerte der Rate-Strategien', () => {
    const laengste = mc({ optionen: ['aaaaaaaaaaaa', 'bbb', 'ccc'] });
    const gleich = mc({ optionen: ['aaa', 'bbb', 'ccc', 'ddd'], begruendungen: [GUT, 'x', 'y', 'z'] });
    const festB = mc({ fest: true, korrekt: 1, begruendungen: ['x', GUT, 'y'] });
    const mehrfach = mc({ korrekt: [0, 1], begruendungen: [GUT, GUT, 'x'] });
    const r = rateQuoten([lektion([laengste, gleich, festB, mehrfach])]);
    expect(r.uebungen).toBe(3);
    // längste: 1 + 1/4 (Gleichstand) + 0 (B ist nicht länger) = 1,25 von 3
    expect(r.laengste).toBeCloseTo(41.7, 1);
    // fest-A: 1/3 + 1/4 + 0
    expect(r.festA).toBeCloseTo(19.4, 1);
    // Zufall: 1/3 + 1/4 + 1/3
    expect(r.zufall).toBeCloseTo(30.6, 1);
  });
});
