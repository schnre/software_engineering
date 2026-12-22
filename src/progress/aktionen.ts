// Fachliche Aktionen, die den Fortschritt verändern. Rein und testbar: der Aufrufer speichert.
import { plusTage } from './datum';
import {
  bewertung, einplanen, INTERVALLE, KARTEN_PRO_LEKTION, kartenProLektion, lektionVonSchluessel, typVorrang, wiederholungVerbuchen,
} from './leitner';
import { streakAktualisieren } from './streak';
import { anteilProLektion, GEFESTIGT_AB, type LektionsAnteil } from './modulcheck';
import { levelFuer, xpFuerLektion, XP_MODUL_GEFESTIGT, XP_PRO_RICHTIGER_WIEDERHOLUNG, XP_WIEDERHOLUNG_ABGESCHLOSSEN } from './xp';
import type { Fortschritt } from './zustand';

export interface Antwort {
  schluessel: string;
  korrekt: boolean;
  /** Selbsteinschätzung nach einer richtigen Antwort: sicher gewusst (true) oder eher geraten (false). Bei falschen Antworten false. */
  sicher: boolean;
  /** Übungstyp. Entscheidet mit, welche sicher gewussten Übungen eine Karte bekommen (ADR 0014). */
  typ?: string;
}

/** Wie viele der beantworteten Übungen nach einer Sitzung in den Boxen liegen und wie viele davon bis morgen fällig werden. */
export interface Einplanung {
  uebungen: number;
  morgen: number;
}

export interface Ergebnis {
  xp: number;
  genauigkeit: number;
  streak: number;
  levelAufstieg?: string;
  ersterAbschluss: boolean;
  fehlerfrei: boolean;
  gemeistert: number;
  einplanung?: Einplanung;
}

function xpGutschreiben(f: Fortschritt, xp: number, tag: string): string | undefined {
  const vorher = levelFuer(f.xp).index;
  f.xp += xp;
  f.aktivitaet[tag] = (f.aktivitaet[tag] ?? 0) + xp;
  const nachher = levelFuer(f.xp);
  return nachher.index > vorher ? nachher.level.name : undefined;
}

/**
 * Antworten einer Lektion, eines Trainings oder eines Modul-Checks in die Boxen einplanen (ADR 0014).
 * Falsch oder geraten: immer. Sicher gewusst: nur, bis die Lektion KARTEN_PRO_LEKTION Karten hat,
 * Übungen mit freiem Abruf zuerst. Übungen ohne Karte kommen weiter im Mischtraining und im Modul-Check vor.
 */
export function antwortenEinplanen(f: Fortschritt, antworten: Antwort[], tag: string): Einplanung {
  const unsicher = antworten.filter((a) => !a.korrekt || !a.sicher);
  const sicher = antworten.filter((a) => a.korrekt && a.sicher && !f.leitner[a.schluessel]);
  for (const a of unsicher) einplanen(f, a.schluessel, bewertung(a.korrekt, a.sicher), tag);
  const karten = kartenProLektion(f);
  for (const a of sicher.sort((x, y) => typVorrang(x.typ) - typVorrang(y.typ))) {
    const id = lektionVonSchluessel(a.schluessel);
    const n = karten.get(id) ?? 0;
    if (n >= KARTEN_PRO_LEKTION) continue;
    einplanen(f, a.schluessel, 'sicher', tag);
    karten.set(id, n + 1);
  }
  const morgen = plusTage(tag, INTERVALLE[1]);
  const eingeplant = antworten.flatMap((a) => f.leitner[a.schluessel] ?? []);
  return { uebungen: eingeplant.length, morgen: eingeplant.filter((k) => k.faellig <= morgen).length };
}

function anteilRichtig(antworten: Antwort[]): number {
  return antworten.length ? antworten.filter((a) => a.korrekt).length / antworten.length : 1;
}

export function lektionAbschliessen(f: Fortschritt, lektionId: string, antworten: Antwort[], tag: string): Ergebnis {
  const genauigkeit = anteilRichtig(antworten);
  const fehlerfrei = antworten.every((a) => a.korrekt);
  const bisher = f.lektionen[lektionId];
  const ersterAbschluss = !bisher;

  const einplanung = antwortenEinplanen(f, antworten, tag);
  if (fehlerfrei) f.perfekt++;

  f.lektionen[lektionId] = {
    abgeschlossenAm: bisher?.abgeschlossenAm ?? tag,
    besteGenauigkeit: Math.max(bisher?.besteGenauigkeit ?? 0, genauigkeit),
    durchgaenge: (bisher?.durchgaenge ?? 0) + 1,
  };

  const xp = xpFuerLektion(ersterAbschluss, fehlerfrei);
  const levelAufstieg = xpGutschreiben(f, xp, tag);
  f.streak = streakAktualisieren(f.streak, tag);
  return { xp, genauigkeit, streak: f.streak.aktuell, levelAufstieg, ersterAbschluss, fehlerfrei, gemeistert: 0, einplanung };
}

export function wiederholungAbschliessen(
  f: Fortschritt,
  antworten: Antwort[],
  tag: string,
  modus: 'leitner' | 'training',
): Ergebnis {
  let gemeistert = 0;
  let einplanung: Einplanung | undefined;
  if (modus === 'leitner') {
    for (const a of antworten) {
      if (wiederholungVerbuchen(f, a.schluessel, bewertung(a.korrekt, a.sicher), tag) === 'gemeistert') gemeistert++;
    }
  } else {
    einplanung = antwortenEinplanen(f, antworten, tag);
  }
  const richtige = antworten.filter((a) => a.korrekt).length;
  const xp = antworten.length ? richtige * XP_PRO_RICHTIGER_WIEDERHOLUNG + XP_WIEDERHOLUNG_ABGESCHLOSSEN : 0;
  const levelAufstieg = xpGutschreiben(f, xp, tag);
  if (antworten.length) f.streak = streakAktualisieren(f.streak, tag);
  return {
    xp,
    genauigkeit: anteilRichtig(antworten),
    streak: f.streak.aktuell,
    levelAufstieg,
    ersterAbschluss: false,
    fehlerfrei: richtige === antworten.length,
    gemeistert,
    einplanung,
  };
}

export interface ModulCheckErgebnis extends Ergebnis {
  /** Anteil richtig pro Lektion, in der Reihenfolge des Moduls. */
  proLektion: LektionsAnteil[];
  /** Dieser Durchgang erreicht mindestens GEFESTIGT_AB. */
  gefestigt: boolean;
  /** Das Modul ist mit diesem Durchgang zum ersten Mal gefestigt (Bonus-XP). */
  neuGefestigt: boolean;
  /** Bestes Ergebnis vor diesem Durchgang. */
  besteVorher?: number;
}

/**
 * Modul-Check verbuchen: Antworten wie im Mischtraining einplanen (ADR 0010), XP wie ein Mischtraining
 * plus einmalig XP_MODUL_GEFESTIGT, wenn das Modul zum ersten Mal gefestigt ist. Speichert das beste Ergebnis.
 */
export function modulCheckAbschliessen(
  f: Fortschritt,
  modulId: string,
  lektionIds: string[],
  antworten: Antwort[],
  tag: string,
): ModulCheckErgebnis {
  const basis = wiederholungAbschliessen(f, antworten, tag, 'training');
  const bisher = f.modulChecks[modulId];
  const warGefestigt = (bisher?.beste ?? 0) >= GEFESTIGT_AB;
  const gefestigt = antworten.length > 0 && basis.genauigkeit >= GEFESTIGT_AB;
  const neuGefestigt = gefestigt && !warGefestigt;
  let levelAufstieg = basis.levelAufstieg;
  let xp = basis.xp;
  if (neuGefestigt) {
    levelAufstieg = xpGutschreiben(f, XP_MODUL_GEFESTIGT, tag) ?? levelAufstieg;
    xp += XP_MODUL_GEFESTIGT;
  }
  if (antworten.length) {
    f.modulChecks[modulId] = {
      beste: Math.max(bisher?.beste ?? 0, basis.genauigkeit),
      am: tag,
      durchgaenge: (bisher?.durchgaenge ?? 0) + 1,
    };
  }
  return {
    ...basis,
    xp,
    levelAufstieg,
    proLektion: anteilProLektion(antworten, lektionIds),
    gefestigt,
    neuGefestigt,
    besteVorher: bisher?.beste,
  };
}
