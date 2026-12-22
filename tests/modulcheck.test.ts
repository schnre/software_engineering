// Modul-Check, Lückenübersicht, gewichtetes Mischtraining und Speicherung des besten Ergebnisses (ADR 0012).
import { describe, expect, it } from 'vitest';
import { modulCheckAbschliessen, type Antwort } from '../src/progress/aktionen';
import { lektionVonSchluessel } from '../src/progress/leitner';
import {
  anteilProLektion, gezieltAuswahl, lueckenListe, modulCheckAuswahl, trainingsAuswahl, trainingsGewicht,
} from '../src/progress/modulcheck';
import { XP_MODUL_GEFESTIGT, XP_PRO_RICHTIGER_WIEDERHOLUNG, XP_WIEDERHOLUNG_ABGESCHLOSSEN } from '../src/progress/xp';
import { leererFortschritt, normalisieren, type LeitnerKarte } from '../src/progress/zustand';

/** Deterministischer Zufall (LCG), damit die Tests reproduzierbar sind. */
function zufall(seed = 1): () => number {
  let x = seed;
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x / 2147483648;
  };
}

const TAG = '2026-05-10';
const karte = (box: number, faellig = TAG): LeitnerKarte => ({ box, faellig });

/** Drei Lektionen à vier Übungen; in jeder Lektion ist die letzte eine Erklären-Übung. */
const kandidaten = ['a', 'b', 'c'].flatMap((l) =>
  [0, 1, 2, 3].map((i) => ({ schluessel: `${l}#${i}`, typ: i === 3 ? 'erklaeren' : 'multiple-choice' })));

describe('Modul-Check: Auswahl', () => {
  it('nimmt höchstens 10, ohne Erklärschritte, zuerst Erklären, dann Box 1, dann den Rest', () => {
    const leitner = { 'a#0': karte(1), 'b#1': karte(1), 'c#2': karte(3) };
    const mitErklaerung = [...kandidaten, { schluessel: 'a#9', typ: 'erklaerung' }];
    for (let seed = 1; seed < 30; seed++) {
      const auswahl = modulCheckAuswahl(mitErklaerung, leitner, 10, zufall(seed));
      expect(auswahl).toHaveLength(10);
      expect(new Set(auswahl).size).toBe(10);
      expect(auswahl).not.toContain('a#9');
      for (const s of ['a#3', 'b#3', 'c#3', 'a#0', 'b#1']) expect(auswahl).toContain(s);
    }
  });

  it('bevorzugt schwache Übungen, wenn nicht alle Platz haben', () => {
    const leitner = { 'a#0': karte(1), 'b#2': karte(1) };
    for (let seed = 1; seed < 20; seed++) {
      const auswahl = modulCheckAuswahl(kandidaten, leitner, 5, zufall(seed));
      expect(auswahl.sort()).toEqual(['a#0', 'a#3', 'b#2', 'b#3', 'c#3']);
    }
  });

  it('verteilt sich auf alle Lektionen und stellt keine zwei derselben Lektion hintereinander', () => {
    const ohneErklaeren = kandidaten.map((k) => ({ ...k, typ: 'multiple-choice' }));
    for (let seed = 1; seed < 30; seed++) {
      const auswahl = modulCheckAuswahl(ohneErklaeren, {}, 6, zufall(seed));
      const lektionen = auswahl.map(lektionVonSchluessel);
      expect(lektionen.filter((l) => l === 'a')).toHaveLength(2);
      expect(lektionen.filter((l) => l === 'b')).toHaveLength(2);
      for (let i = 1; i < lektionen.length; i++) expect(lektionen[i]).not.toBe(lektionen[i - 1]);
    }
  });

  it('nimmt alles, wenn das Modul weniger Übungen hat', () => {
    expect(modulCheckAuswahl(kandidaten.slice(0, 3), {}, 10, zufall())).toHaveLength(3);
  });
});

describe('Mischtraining: Gewichtung', () => {
  it('gewichtet 3 : 2 : 1 nach Box, ohne Karte wie Box 2, plus 1 für Lektionen mit Lücken', () => {
    expect(trainingsGewicht(karte(1), false)).toBe(3);
    expect(trainingsGewicht(karte(2), false)).toBe(2);
    expect(trainingsGewicht(karte(3), false)).toBe(1);
    expect(trainingsGewicht(karte(6), false)).toBe(1);
    expect(trainingsGewicht(undefined, false)).toBe(2); // kommt in der Wiederholung nicht vor (ADR 0014)
    expect(trainingsGewicht(karte(3), true)).toBe(2);
  });

  it('zieht schwache Übungen deutlich öfter, schliesst aber keine aus', () => {
    const schluessel = Array.from({ length: 20 }, (_, i) => `l${i % 4}#${i}`);
    const leitner: Record<string, LeitnerKarte> = {};
    schluessel.forEach((s, i) => { leitner[s] = karte(i < 2 ? 1 : 4); });
    const z = zufall(7);
    const zaehler = new Map<string, number>();
    for (let n = 0; n < 2000; n++) {
      const a = trainingsAuswahl(schluessel, leitner, 5, z);
      expect(new Set(a).size).toBe(5);
      for (const s of a) zaehler.set(s, (zaehler.get(s) ?? 0) + 1);
    }
    const schwach = (zaehler.get(schluessel[0])! + zaehler.get(schluessel[1])!) / 2;
    const stark = schluessel.slice(2).map((s) => zaehler.get(s) ?? 0);
    expect(Math.min(...stark)).toBeGreaterThan(0);
    expect(schwach).toBeGreaterThan(2 * (stark.reduce((x, y) => x + y, 0) / stark.length));
  });
});

describe('Gezielt üben', () => {
  it('nimmt schwache zuerst: niedrige Box, dann früher fällig', () => {
    const leitner = { 'x#0': karte(3), 'x#1': karte(1, '2026-05-12'), 'x#2': karte(1, '2026-05-09'), 'x#3': karte(2) };
    expect(gezieltAuswahl(['x#0', 'x#1', 'x#2', 'x#3'], leitner, 10, zufall())).toEqual(['x#2', 'x#1', 'x#3', 'x#0']);
    expect(gezieltAuswahl(['x#0', 'x#1', 'x#2', 'x#3'], leitner, 2, zufall())).toEqual(['x#2', 'x#1']);
  });
});

describe('Lückenübersicht', () => {
  it('zeigt nur Lektionen mit Box-1-Karten, die dringendsten zuerst', () => {
    const leitner = {
      'a#0': karte(1), 'a#1': karte(4), 'a#2': karte(4), 'a#3': karte(4),
      'b#0': karte(1), 'b#1': karte(1, '2026-05-11'), 'b#2': karte(2),
      'c#0': karte(1), 'c#1': karte(2, '2026-05-01'),
      'd#0': karte(2), 'd#1': karte(5),
    };
    const liste = lueckenListe(leitner, TAG);
    expect(liste.map((l) => l.lektionId)).toEqual(['b', 'c', 'a']);
    expect(liste[0]).toEqual({ lektionId: 'b', box1: 2, box2: 1, faellig: 2, karten: 3 });
    expect(liste[1]).toEqual({ lektionId: 'c', box1: 1, box2: 1, faellig: 2, karten: 2 });
  });

  it('ist leer ohne Box-1-Karten', () => {
    expect(lueckenListe({ 'a#0': karte(2) }, TAG)).toEqual([]);
  });
});

describe('Modul-Check: Ergebnis und Speicherung', () => {
  const ids = ['m-l1', 'm-l2', 'm-l3'];
  const antworten = (richtig: boolean[]): Antwort[] =>
    richtig.map((korrekt, i) => ({ schluessel: `${ids[i % 2]}#${i}`, korrekt, sicher: korrekt }));

  it('berechnet den Anteil pro Lektion in Modulreihenfolge, ohne Lektionen ohne Übung', () => {
    expect(anteilProLektion(antworten([true, false, true, true]), ids)).toEqual([
      { lektionId: 'm-l1', richtig: 2, gesamt: 2 },
      { lektionId: 'm-l2', richtig: 1, gesamt: 2 },
    ]);
  });

  it('speichert das beste Ergebnis, gibt den Bonus nur beim ersten Festigen und plant alles ein', () => {
    const f = leererFortschritt();
    const r1 = modulCheckAbschliessen(f, '1.1', ids, antworten([true, false, true, false, true]), TAG);
    expect(r1.gefestigt).toBe(false);
    expect(r1.xp).toBe(3 * XP_PRO_RICHTIGER_WIEDERHOLUNG + XP_WIEDERHOLUNG_ABGESCHLOSSEN);
    expect(f.modulChecks['1.1']).toEqual({ beste: 0.6, am: TAG, durchgaenge: 1 });
    expect(Object.keys(f.leitner)).toHaveLength(5);
    expect(f.leitner['m-l2#1']).toEqual({ box: 1, faellig: TAG });

    const r2 = modulCheckAbschliessen(f, '1.1', ids, antworten([true, true, true, true, false]), '2026-05-11');
    expect(r2.gefestigt).toBe(true);
    expect(r2.neuGefestigt).toBe(true);
    expect(r2.besteVorher).toBe(0.6);
    expect(r2.xp).toBe(4 + XP_WIEDERHOLUNG_ABGESCHLOSSEN + XP_MODUL_GEFESTIGT);
    expect(f.modulChecks['1.1']).toEqual({ beste: 0.8, am: '2026-05-11', durchgaenge: 2 });

    const r3 = modulCheckAbschliessen(f, '1.1', ids, antworten([true, false, false, false, false]), '2026-05-12');
    expect(r3.neuGefestigt).toBe(false);
    expect(r3.xp).toBe(1 + XP_WIEDERHOLUNG_ABGESCHLOSSEN);
    expect(f.modulChecks['1.1'].beste).toBe(0.8);
    expect(f.modulChecks['1.1'].durchgaenge).toBe(3);
  });

  it('lädt Stände ohne modulChecks und bereinigt ungültige Einträge (kein Versionssprung)', () => {
    const alt = { ...leererFortschritt() } as Record<string, unknown>;
    delete alt.modulChecks;
    expect(normalisieren(alt).modulChecks).toEqual({});
    const f = normalisieren({
      ...leererFortschritt(),
      modulChecks: { '1.1': { beste: 1.7, am: TAG, durchgaenge: 2 }, '1.2': { beste: 0.5, am: 'gestern' }, '1.3': 'kaputt' },
    });
    expect(f.version).toBe(3);
    expect(f.modulChecks).toEqual({ '1.1': { beste: 1, am: TAG, durchgaenge: 2 } });
  });
});
