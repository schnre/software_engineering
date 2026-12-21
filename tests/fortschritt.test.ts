import { describe, expect, it, vi } from 'vitest';
import { erreichteAbzeichen, neueAbzeichen } from '../src/progress/abzeichen';
import { antwortenEinplanen, lektionAbschliessen, wiederholungAbschliessen } from '../src/progress/aktionen';
import { plusTage, tageZwischen } from '../src/progress/datum';
import { importText, exportText } from '../src/progress/export';
import {
  BOXEN, dringlichkeit, einplanen, faelligeKarten, INTERVALLE, kartenProBox, KONTROLL_BOX, KONTROLLE_TAGE, kontrollKarten,
  lektionVonSchluessel, neueKarte, sitzungsAuswahl, typVorrang, ueberzaehligeKarten, verschraenken, wiederholungVerbuchen,
} from '../src/progress/leitner';
import { streakAktualisieren, streakHeute } from '../src/progress/streak';
import { levelFuer } from '../src/progress/xp';
import { leererFortschritt, normalisieren, type MigrationsKontext } from '../src/progress/zustand';

describe('Datum', () => {
  it('rechnet über Monatsgrenzen', () => {
    expect(plusTage('2026-01-31', 1)).toBe('2026-02-01');
    expect(tageZwischen('2026-03-28', '2026-04-02')).toBe(5);
  });
});

describe('Streak', () => {
  it('zählt aufeinanderfolgende Tage und beginnt nach einer Lücke neu', () => {
    let s = leererFortschritt().streak;
    s = streakAktualisieren(s, '2026-05-01');
    s = streakAktualisieren(s, '2026-05-02');
    s = streakAktualisieren(s, '2026-05-02');
    expect(s.aktuell).toBe(2);
    s = streakAktualisieren(s, '2026-05-05');
    expect(s).toEqual({ aktuell: 1, laengste: 2, letzterTag: '2026-05-05' });
  });

  it('zeigt einen verfallenen Streak als 0 an', () => {
    const s = { aktuell: 4, laengste: 4, letzterTag: '2026-05-01' };
    expect(streakHeute(s, '2026-05-02')).toBe(4);
    expect(streakHeute(s, '2026-05-03')).toBe(0);
  });
});

describe('Level', () => {
  it('ordnet XP den Stufen zu', () => {
    expect(levelFuer(0).level.name).toBe('Junior');
    expect(levelFuer(450).level.name).toBe('Mid');
    expect(levelFuer(5000).level.name).toBe('Principal');
    expect(levelFuer(225).anteil).toBeCloseTo(0.5);
  });
});

const r = (schluessel: string, sicher = true) => ({ schluessel, korrekt: true, sicher });
const geraten = (schluessel: string) => ({ schluessel, korrekt: true, sicher: false });
const falsch = (schluessel: string) => ({ schluessel, korrekt: false, sicher: false });

describe('Lektion abschliessen', () => {
  it('vergibt Bonus-XP für fehlerfreie Durchgänge', () => {
    const f = leererFortschritt();
    const e = lektionAbschliessen(f, 'p1-m1-l1', [r('a')], '2026-05-01');
    expect(e.xp).toBe(15);
    expect(e.fehlerfrei).toBe(true);
    expect(f.lektionen['p1-m1-l1'].durchgaenge).toBe(1);
  });

  it('gibt für geratene richtige Antworten gleich viele XP wie für sichere', () => {
    const a = leererFortschritt();
    const b = leererFortschritt();
    expect(lektionAbschliessen(a, 'x', [r('x#1')], '2026-05-01').xp)
      .toBe(lektionAbschliessen(b, 'x', [geraten('x#1')], '2026-05-01').xp);
  });

  it('plant Unsicheres immer ein und füllt mit sicheren auf 3 Karten auf', () => {
    const f = leererFortschritt();
    const e = lektionAbschliessen(f, 'x', [falsch('x#1'), geraten('x#2'), r('x#3'), r('x#4'), r('x#5')], '2026-05-01');
    expect(f.leitner).toEqual({
      'x#1': { box: 1, faellig: '2026-05-01' },
      'x#2': { box: 1, faellig: '2026-05-02' },
      'x#3': { box: 2, faellig: '2026-05-04' },
    });
    expect(e.einplanung).toEqual({ uebungen: 3, morgen: 2 });
  });

  it('gibt unter den sicheren Antworten denen mit freiem Abruf den Vorrang', () => {
    const f = leererFortschritt();
    const typen = ['multiple-choice', 'zuordnen', 'code-lesen', 'reihenfolge', 'lueckentext', 'erklaeren'];
    lektionAbschliessen(f, 'x', typen.map((typ, i) => ({ ...r(`x#${i}`), typ })), '2026-05-01');
    expect(Object.keys(f.leitner).sort()).toEqual(['x#2', 'x#4', 'x#5']);
    expect(typVorrang('erklaeren')).toBeLessThan(typVorrang('multiple-choice'));
    expect(typVorrang(undefined)).toBeGreaterThan(typVorrang('reihenfolge'));
  });

  it('nimmt mehr als 3 Karten auf, wenn mehr als 3 Antworten unsicher waren', () => {
    const f = leererFortschritt();
    lektionAbschliessen(f, 'x', [falsch('x#1'), falsch('x#2'), geraten('x#3'), falsch('x#4'), r('x#5')], '2026-05-01');
    expect(Object.keys(f.leitner)).toEqual(['x#1', 'x#2', 'x#3', 'x#4']);
  });

  it('gibt einer Übung ohne Karte eine, sobald sie später falsch ist', () => {
    const f = leererFortschritt();
    lektionAbschliessen(f, 'x', [r('x#1'), r('x#2'), r('x#3'), r('x#4')], '2026-05-01');
    expect(f.leitner['x#4']).toBeUndefined();
    const e = antwortenEinplanen(f, [r('x#4')], '2026-05-10');
    expect(e.uebungen).toBe(0);
    antwortenEinplanen(f, [falsch('x#4')], '2026-05-11');
    expect(f.leitner['x#4']).toEqual({ box: 1, faellig: '2026-05-11' });
  });

  it('gibt bei einem weiteren Durchgang weniger XP und behält die beste Genauigkeit', () => {
    const f = leererFortschritt();
    lektionAbschliessen(f, 'x', [falsch('x#1'), r('x#2')], '2026-05-01');
    const e = lektionAbschliessen(f, 'x', [], '2026-05-01');
    expect(e.xp).toBe(4);
    expect(f.lektionen.x.besteGenauigkeit).toBe(1);
  });
});

describe('Einplanen ausserhalb der Wiederholung', () => {
  it('erzeugt neue Karten nach der Tabelle aus dem Auftrag', () => {
    expect(neueKarte('falsch', '2026-05-01')).toEqual({ box: 1, faellig: '2026-05-01' });
    expect(neueKarte('geraten', '2026-05-01')).toEqual({ box: 1, faellig: '2026-05-02' });
    expect(neueKarte('sicher', '2026-05-01')).toEqual({ box: 2, faellig: '2026-05-04' });
  });

  it('stuft bei einer schlechteren Antwort herunter', () => {
    const f = leererFortschritt();
    f.leitner.a = { box: 4, faellig: '2026-06-01' };
    f.leitner.b = { box: 4, faellig: '2026-06-01' };
    einplanen(f, 'a', 'falsch', '2026-05-01');
    einplanen(f, 'b', 'geraten', '2026-05-01');
    expect(f.leitner.a).toEqual({ box: 1, faellig: '2026-05-01' });
    expect(f.leitner.b).toEqual({ box: 1, faellig: '2026-05-02' });
  });

  it('zieht bei einer besseren Antwort nicht vor: Box und Fälligkeit bleiben', () => {
    const f = leererFortschritt();
    f.leitner.a = { box: 1, faellig: '2026-05-01' };
    f.leitner.b = { box: 4, faellig: '2026-06-01' };
    f.leitner.c = { box: 1, faellig: '2026-05-01' };
    einplanen(f, 'a', 'sicher', '2026-05-01');
    einplanen(f, 'b', 'sicher', '2026-05-01');
    einplanen(f, 'c', 'geraten', '2026-05-01'); // fällig heute bleibt heute
    expect(f.leitner.a).toEqual({ box: 1, faellig: '2026-05-01' });
    expect(f.leitner.b).toEqual({ box: 4, faellig: '2026-06-01' });
    expect(f.leitner.c).toEqual({ box: 1, faellig: '2026-05-01' });
  });

  it('Mischtraining plant ein und befördert nicht', () => {
    const f = leererFortschritt();
    f.leitner.c = { box: 3, faellig: '2026-05-01' };
    const e = wiederholungAbschliessen(f, [r('a'), falsch('b'), r('c')], '2026-05-01', 'training');
    expect(f.leitner.a).toEqual({ box: 2, faellig: '2026-05-04' });
    expect(f.leitner.b).toEqual({ box: 1, faellig: '2026-05-01' });
    expect(f.leitner.c).toEqual({ box: 3, faellig: '2026-05-01' });
    expect(e.xp).toBe(2 * 1 + 3);
    expect(e.einplanung).toEqual({ uebungen: 3, morgen: 2 });
    expect(f.streak.aktuell).toBe(1);
  });
});

describe('Leitner-Wiederholung', () => {
  it('verwendet die Abstände 1, 3, 7, 16 und 35 Tage', () => {
    expect(INTERVALLE.slice(1, BOXEN + 1)).toEqual([1, 3, 7, 16, 35]);
    expect(KONTROLLE_TAGE).toBe(90);
  });

  it('befördert bis Box 5 und meistert danach, ohne die Karte zu löschen', () => {
    const f = leererFortschritt();
    f.leitner.k = { box: 1, faellig: '2026-05-01' };
    let tag = '2026-05-01';
    for (const box of [2, 3, 4, 5]) {
      expect(wiederholungVerbuchen(f, 'k', 'sicher', tag)).toBe('befoerdert');
      expect(f.leitner.k.box).toBe(box);
      tag = f.leitner.k.faellig;
    }
    expect(f.leitner.k.faellig).toBe(plusTage('2026-05-01', 3 + 7 + 16 + 35));
    expect(wiederholungVerbuchen(f, 'k', 'sicher', tag)).toBe('gemeistert');
    expect(f.leitner.k).toEqual({ box: KONTROLL_BOX, faellig: plusTage(tag, 90), gemeistert: true });
    expect(f.gemeistert).toBe(1);
    expect(kartenProBox(f)).toEqual([0, 0, 0, 0, 0]);
    expect(kontrollKarten(f)).toBe(1);
  });

  it('prüft gemeisterte Karten nach 90 Tagen; falsch fällt in Box 1, ohne doppelt zu zählen', () => {
    const f = leererFortschritt();
    f.gemeistert = 1;
    f.leitner.k = { box: KONTROLL_BOX, faellig: '2026-08-01', gemeistert: true };
    expect(faelligeKarten(f, '2026-07-31')).toEqual([]);
    expect(wiederholungVerbuchen(f, 'k', 'sicher', '2026-08-01')).toBe('bestaetigt');
    expect(f.leitner.k.faellig).toBe(plusTage('2026-08-01', 90));
    expect(wiederholungVerbuchen(f, 'k', 'falsch', f.leitner.k.faellig)).toBe('zurueck');
    expect(f.leitner.k.box).toBe(1);
    for (const tag of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05']) wiederholungVerbuchen(f, 'k', 'sicher', tag);
    expect(f.leitner.k.box).toBe(KONTROLL_BOX);
    expect(f.gemeistert).toBe(1);
  });

  it('setzt falsche und geratene Antworten zurück in Box 1, fällig am Folgetag', () => {
    const f = leererFortschritt();
    f.leitner.k = { box: 4, faellig: '2026-05-01' };
    f.leitner.g = { box: 3, faellig: '2026-05-01' };
    wiederholungVerbuchen(f, 'k', 'falsch', '2026-05-01');
    wiederholungVerbuchen(f, 'g', 'geraten', '2026-05-01');
    expect(f.leitner.k).toEqual({ box: 1, faellig: '2026-05-02' });
    expect(f.leitner.g).toEqual({ box: 1, faellig: '2026-05-02' });
    expect(faelligeKarten(f, '2026-05-01')).toEqual([]);
    expect(faelligeKarten(f, '2026-05-02').sort()).toEqual(['g', 'k']);
  });

  it('zählt in der Wiederholung "eher geraten" wie falsch, gibt aber XP', () => {
    const f = leererFortschritt();
    f.leitner.k = { box: 2, faellig: '2026-05-01' };
    const e = wiederholungAbschliessen(f, [geraten('k')], '2026-05-01', 'leitner');
    expect(f.leitner.k.box).toBe(1);
    expect(e.xp).toBe(1 + 3);
  });
});

describe('Auswahl einer Wiederholungssitzung', () => {
  it('nimmt bei gleicher Dringlichkeit zuerst niedrige Boxen, höchstens max Übungen', () => {
    const f = leererFortschritt();
    for (let i = 0; i < 10; i++) f.leitner[`l${i}#0`] = { box: 3, faellig: '2026-05-01' };
    for (let i = 0; i < 5; i++) f.leitner[`m${i}#0`] = { box: 1, faellig: '2026-05-01' };
    const auswahl = sitzungsAuswahl(f, faelligeKarten(f, '2026-05-01'), 12, '2026-05-01');
    expect(auswahl).toHaveLength(12);
    expect(auswahl.slice(0, 5).every((s) => s.startsWith('m'))).toBe(true);
  });

  it('zieht stark verspätete Karten hoher Boxen den frischen in Box 1 vor', () => {
    const f = leererFortschritt();
    f.leitner['alt#0'] = { box: 4, faellig: '2026-04-01' }; // 30 Tage zu spät bei Abstand 16
    f.leitner['mittel#0'] = { box: 1, faellig: '2026-04-30' }; // 1 Tag zu spät bei Abstand 1
    f.leitner['neu#0'] = { box: 1, faellig: '2026-05-01' };
    f.leitner['kontrolle#0'] = { box: KONTROLL_BOX, faellig: '2026-04-22' }; // 9 von 90 Tagen
    expect(dringlichkeit(f.leitner['mittel#0'], '2026-05-01')).toBe(1);
    expect(dringlichkeit(f.leitner['neu#0'], '2026-05-01')).toBe(0);
    expect(sitzungsAuswahl(f, faelligeKarten(f, '2026-05-01'), 12, '2026-05-01')).toEqual(['alt#0', 'mittel#0', 'kontrolle#0', 'neu#0']);
  });

  it('stellt Übungen derselben Lektion nicht direkt hintereinander, wenn es sich vermeiden lässt', () => {
    expect(verschraenken(['a#1', 'a#2', 'a#3', 'b#1', 'b#2', 'c#1'])).toEqual(['a#1', 'b#1', 'a#2', 'b#2', 'a#3', 'c#1']);
    expect(verschraenken(['a#1', 'a#2'])).toEqual(['a#1', 'a#2']);
    const f = leererFortschritt();
    for (const l of ['a', 'b', 'c']) for (let i = 0; i < 4; i++) f.leitner[`${l}#${i}`] = { box: 1, faellig: '2026-05-01' };
    const auswahl = sitzungsAuswahl(f, faelligeKarten(f, '2026-05-01'), 12, '2026-05-01', () => 0);
    for (let i = 1; i < auswahl.length; i++) expect(lektionVonSchluessel(auswahl[i])).not.toBe(lektionVonSchluessel(auswahl[i - 1]));
  });
});

describe('Stapel entlasten', () => {
  it('behält Box 1, Gemeistertes und mindestens 3 Karten pro Lektion', () => {
    const f = leererFortschritt();
    const typen: Record<string, string> = { 'a#0': 'multiple-choice', 'a#1': 'zuordnen', 'a#2': 'code-lesen', 'a#3': 'erklaeren', 'a#4': 'lueckentext' };
    for (const s of Object.keys(typen)) f.leitner[s] = { box: 2, faellig: '2026-05-01' };
    for (const i of [0, 1, 2, 3]) f.leitner[`b#${i}`] = { box: 1, faellig: '2026-05-01' };
    f.leitner['b#4'] = { box: 3, faellig: '2026-05-01' };
    f.leitner['c#0'] = { box: KONTROLL_BOX, faellig: '2026-05-01', gemeistert: true };
    f.leitner['c#1'] = { box: 2, faellig: '2026-05-01', gemeistert: true };
    f.leitner['c#2'] = { box: 5, faellig: '2026-05-01' };
    expect(ueberzaehligeKarten(f, (s) => typen[s]).sort()).toEqual(['a#0', 'a#1', 'b#4']);
  });
});

describe('Wiederholungslast über ein Jahr (ADR 0014)', () => {
  /** 180 Lektionen mit je 6 Übungen, eine pro Tag; in Lektionen sitzen 75 %, in der Wiederholung `trefferquote`. */
  function simulieren(runden: number, trefferquote: number, seed: number) {
    let x = seed;
    const zufall = () => (x = (x * 48271) % 2147483647) / 2147483647;
    const typen = ['multiple-choice', 'zuordnen', 'code-lesen', 'lueckentext', 'fehler-finden', 'erklaeren'];
    const f = leererFortschritt();
    let tag = '2026-01-01';
    let rueckstand = 0;
    let verspaetung = 0;
    for (let t = 0; t < 365; t++, tag = plusTage(tag, 1)) {
      if (t < 180) antwortenEinplanen(f, typen.map((typ, i) => ({ ...(zufall() < 0.75 ? r(`l${t}#${i}`) : falsch(`l${t}#${i}`)), typ })), tag);
      for (let n = 0; n < runden; n++) {
        for (const s of sitzungsAuswahl(f, faelligeKarten(f, tag), 12, tag, zufall)) {
          wiederholungVerbuchen(f, s, zufall() < trefferquote ? 'sicher' : 'falsch', tag);
        }
      }
      const offen = faelligeKarten(f, tag);
      rueckstand = Math.max(rueckstand, offen.length);
      for (const s of offen) verspaetung = Math.max(verspaetung, tageZwischen(f.leitner[s].faellig, tag));
    }
    return { rueckstand, verspaetung, amEnde: faelligeKarten(f, tag).length };
  }

  it('hält bei einer Lektion und zwei Runden pro Tag den Stapel klein', () => {
    for (const seed of [1, 7, 42]) {
      const { rueckstand, verspaetung } = simulieren(2, 0.85, seed);
      expect(rueckstand).toBeLessThan(80); // vor ADR 0014 über 800
      expect(verspaetung).toBeLessThanOrEqual(14);
    }
  });
});

describe('Abzeichen', () => {
  it('werden aus dem Fortschritt berechnet und neue erkannt', () => {
    const f = leererFortschritt();
    const k = { fertigePhasen: new Set<number>(), lektionenGesamt: 3 };
    const vorher = erreichteAbzeichen(f, k);
    expect(vorher.size).toBe(0);
    lektionAbschliessen(f, 'p1-m1-l1', [r('a')], '2026-05-01');
    const nachher = erreichteAbzeichen(f, { ...k, fertigePhasen: new Set([1]) });
    expect(neueAbzeichen(vorher, nachher).map((a) => a.id)).toEqual(['erste', 'perfekt1', 'phase1']);
    expect(f.perfekt).toBe(1);
  });

  it('Tagesziel wird beim Import nur mit erlaubten Werten übernommen', () => {
    expect(normalisieren({ version: 1, einstellungen: { tagesziel: 35 } }).einstellungen.tagesziel).toBe(35);
    expect(normalisieren({ version: 1, einstellungen: { tagesziel: 999 } }).einstellungen.tagesziel).toBe(20);
  });
});

describe('Export und Import', () => {
  const kontext: MigrationsKontext = { heute: '2026-05-02', lernpfad: [{ lektionId: 'p1-m1-l1', schluessel: ['p1-m1-l1#2', 'p1-m1-l1#9'] }] };

  it('überträgt den Fortschritt verlustfrei', () => {
    const f = leererFortschritt();
    lektionAbschliessen(f, 'p1-m1-l1', [falsch('p1-m1-l1#2'), r('p1-m1-l1#3')], '2026-05-01');
    f.leitner['p1-m1-l1#4'] = { box: KONTROLL_BOX, faellig: '2026-08-01', gemeistert: true };
    f.einstellungen.thema = 'dunkel';
    expect(importText(exportText(f), kontext)).toEqual(f);
  });

  it('weist fremde oder kaputte Dateien ab', () => {
    expect(() => importText('{kein json', kontext)).toThrow(/JSON/);
    expect(() => importText(JSON.stringify({ app: 'andere-app', fortschritt: {} }), kontext)).toThrow(/Engineering Academy/);
    expect(() => importText(JSON.stringify({ version: 99 }), kontext)).toThrow();
  });

  it('bereinigt ungültige Felder', () => {
    const f = normalisieren({ version: 1, xp: -5, leitner: { a: { box: 9, faellig: '2026-01-01', gemeistert: 'ja' }, b: { box: 1, faellig: 'gestern' } } });
    expect(f.xp).toBe(0);
    expect(f.leitner).toEqual({ a: { box: KONTROLL_BOX, faellig: '2026-01-01' } });
  });

  it('übernimmt Fortschritt aus Version 1 mit der alten Phasen-Nummerierung', () => {
    const l = { abgeschlossenAm: '2026-10-16', besteGenauigkeit: 1, durchgaenge: 1 };
    const f = normalisieren({
      version: 1,
      lektionen: { 'p1-m1-l1': l, 'p3-m2-l1': l, 'p8-m1-l2': l },
      leitner: { 'p5-m3-l1#2': { box: 2, faellig: '2026-10-18' } },
    });
    expect(f.version).toBe(3);
    expect(Object.keys(f.lektionen).sort()).toEqual(['p1-m1-l1', 'p13-m1-l2', 'p4-m2-l1']);
    expect(Object.keys(f.leitner)).toEqual(['p8-m3-l1#2']);
    expect(Object.keys(normalisieren({ version: 2, lektionen: { 'p3-m2-l1': l } }).lektionen)).toEqual(['p3-m2-l1']);
  });

  it('migriert Version 2: abgeschlossene Lektionen werden auf 3 Karten aufgefüllt, verteilt ab morgen', () => {
    const l = { abgeschlossenAm: '2026-10-16', besteGenauigkeit: 1, durchgaenge: 1 };
    const kontext: MigrationsKontext = {
      heute: '2026-12-11',
      lernpfad: [
        { lektionId: 'a', schluessel: Array.from({ length: 10 }, (_, i) => `a#${i}`) },
        { lektionId: 'nicht-fertig', schluessel: ['nicht-fertig#0'] },
        { lektionId: 'b', schluessel: Array.from({ length: 10 }, (_, i) => `b#${i}`) },
        { lektionId: 'c', schluessel: Array.from({ length: 12 }, (_, i) => `c#${i}`) },
        ...['d', 'e', 'g', 'h'].map((lektionId) => ({ lektionId, schluessel: [0, 1, 2, 3].map((i) => `${lektionId}#${i}`) })),
      ],
    };
    const export2 = JSON.stringify({
      app: 'engineering-academy',
      exportiertAm: '2026-11-01T10:00:00.000Z',
      fortschritt: {
        version: 2, xp: 120, gemeistert: 3,
        lektionen: { a: l, b: l, c: l, d: l, e: l, g: l, h: l },
        leitner: { 'a#3': { box: 4, faellig: '2026-12-20' }, 'b#0': { box: 1, faellig: '2026-11-02' } },
      },
    });
    const f = importText(export2, kontext);
    expect(f.version).toBe(3);
    expect(f.gemeistert).toBe(3);
    // Bestehende Karten behalten Box und Datum
    expect(f.leitner['a#3']).toEqual({ box: 4, faellig: '2026-12-20' });
    expect(f.leitner['b#0']).toEqual({ box: 1, faellig: '2026-11-02' });
    expect(f.leitner['nicht-fertig#0']).toBeUndefined();
    // 2 + 2 + 5 × 3 neue Karten, alle in Box 2, höchstens 15 pro Tag ab morgen, in der Reihenfolge des Lernpfads
    const neu = Object.entries(f.leitner).filter(([k]) => k !== 'a#3' && k !== 'b#0');
    expect(neu).toHaveLength(19);
    expect(neu.every(([, k]) => k.box === 2)).toBe(true);
    const proTag = new Map<string, number>();
    for (const [, k] of neu) proTag.set(k.faellig, (proTag.get(k.faellig) ?? 0) + 1);
    expect([...proTag.entries()].sort()).toEqual([['2026-12-12', 15], ['2026-12-13', 4]]);
    expect(f.leitner['a#0'].faellig).toBe('2026-12-12');
    expect(f.leitner['a#2']).toBeUndefined();
    expect(f.leitner['h#2'].faellig).toBe('2026-12-13');
    expect(faelligeKarten(f, '2026-12-11')).toEqual(['b#0']);
  });

  it('migriert Version 1 (alte Phasen-Nummern) ebenso und lässt Version 3 unverändert', () => {
    const l = { abgeschlossenAm: '2026-10-16', besteGenauigkeit: 1, durchgaenge: 1 };
    const kontext: MigrationsKontext = { heute: '2026-12-11', lernpfad: [{ lektionId: 'p4-m1-l1', schluessel: ['p4-m1-l1#0', 'p4-m1-l1#1'] }] };
    const f1 = normalisieren({ version: 1, lektionen: { 'p3-m1-l1': l }, leitner: { 'p3-m1-l1#1': { box: 3, faellig: '2026-12-15' } } }, kontext);
    expect(f1.leitner).toEqual({ 'p4-m1-l1#0': { box: 2, faellig: '2026-12-12' }, 'p4-m1-l1#1': { box: 3, faellig: '2026-12-15' } });
    const f3 = normalisieren({ version: 3, lektionen: { 'p4-m1-l1': l }, leitner: {} }, kontext);
    expect(f3.leitner).toEqual({});
  });
});

describe('Laden aus dem Speicher', () => {
  it('migriert einen gespeicherten Fortschritt der Version 2 und schreibt ihn sofort zurück', async () => {
    const daten = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => daten.get(k) ?? null,
      setItem: (k: string, v: string) => void daten.set(k, v),
      removeItem: (k: string) => void daten.delete(k),
    });
    try {
      const { laden } = await import('../src/progress/speicher');
      const schluessel = 'engineering-academy:fortschritt:v1';
      const l = { abgeschlossenAm: '2026-10-16', besteGenauigkeit: 1, durchgaenge: 1 };
      daten.set(schluessel, JSON.stringify({ version: 2, xp: 50, lektionen: { a: l }, leitner: { 'a#1': { box: 3, faellig: '2026-12-20' } } }));
      const f = laden({ heute: '2026-12-11', lernpfad: [{ lektionId: 'a', schluessel: ['a#0', 'a#1'] }] });
      expect(f.xp).toBe(50);
      expect(f.leitner).toEqual({ 'a#0': { box: 2, faellig: '2026-12-12' }, 'a#1': { box: 3, faellig: '2026-12-20' } });
      expect(JSON.parse(daten.get(schluessel)!)).toEqual(f);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
