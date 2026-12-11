// Leitner-System: fünf Lern-Boxen und eine Kontroll-Box für gemeisterte Übungen (ADR 0005, ADR 0010).
// Je höher die Box, desto länger der Abstand bis zur nächsten Abfrage.
import { plusTage } from './datum';
import type { Fortschritt, LeitnerKarte } from './zustand';

/** Anzahl Lern-Boxen. */
export const BOXEN = 5;
/** Box für gemeisterte Karten: Sie bleiben gespeichert und kommen nach KONTROLLE_TAGE zur Kontrolle. */
export const KONTROLL_BOX = BOXEN + 1;
export const KONTROLLE_TAGE = 90;
/**
 * Abstand in Tagen, nachdem eine Karte in Box n gelandet ist (Index = Box).
 * Heuristik: Entscheidend ist, *dass* verteilt wiederholt wird, nicht das genaue Muster (ADR 0010).
 */
export const INTERVALLE = [0, 1, 3, 7, 16, 35, KONTROLLE_TAGE] as const;

/** Wie eine Antwort ausgefallen ist: falsch, richtig aber eher geraten, oder richtig und sicher gewusst. */
export type Bewertung = 'falsch' | 'geraten' | 'sicher';

export function bewertung(korrekt: boolean, sicher: boolean): Bewertung {
  return !korrekt ? 'falsch' : sicher ? 'sicher' : 'geraten';
}

/** Karte für eine Übung, die ausserhalb der Leitner-Wiederholung beantwortet wurde (Lektion, Training, Modul-Check). */
export function neueKarte(b: Bewertung, tag: string): LeitnerKarte {
  if (b === 'falsch') return { box: 1, faellig: tag };
  if (b === 'geraten') return { box: 1, faellig: plusTage(tag, INTERVALLE[1]) };
  return { box: 2, faellig: plusTage(tag, INTERVALLE[2]) };
}

/** Ist Karte a „schlechter gestellt“ (niedrigere Box oder bei gleicher Box früher fällig) als b? */
function frueher(a: LeitnerKarte, b: LeitnerKarte): boolean {
  return a.box < b.box || (a.box === b.box && a.faellig < b.faellig);
}

/**
 * Übung aus einer Lektion, dem Mischtraining oder dem Modul-Check einplanen.
 * Ohne Karte: neue Karte nach Bewertung. Mit Karte: Eine schlechtere Antwort stuft herunter,
 * eine bessere zieht nicht vor (Box und Fälligkeit bleiben).
 */
export function einplanen(f: Fortschritt, schluessel: string, b: Bewertung, tag: string): void {
  const alt = f.leitner[schluessel];
  const ziel = neueKarte(b, tag);
  if (!alt) {
    f.leitner[schluessel] = ziel;
    return;
  }
  if (b === 'sicher' || !frueher(ziel, alt)) return;
  f.leitner[schluessel] = alt.gemeistert ? { ...ziel, gemeistert: true } : ziel;
}

export type LeitnerAusgang = 'befoerdert' | 'zurueck' | 'gemeistert' | 'bestaetigt';

/** Antwort in einer Leitner-Wiederholung verbuchen. „Eher geraten“ zählt wie falsch. */
export function wiederholungVerbuchen(
  f: Fortschritt,
  schluessel: string,
  b: Bewertung,
  tag: string,
): LeitnerAusgang {
  const karte = f.leitner[schluessel] ?? { box: 1, faellig: tag };
  const merker = karte.gemeistert ? { gemeistert: true as const } : {};
  if (b !== 'sicher') {
    f.leitner[schluessel] = { box: 1, faellig: plusTage(tag, INTERVALLE[1]), ...merker };
    return 'zurueck';
  }
  if (karte.box >= KONTROLL_BOX) {
    f.leitner[schluessel] = { box: KONTROLL_BOX, faellig: plusTage(tag, KONTROLLE_TAGE), ...merker };
    return 'bestaetigt';
  }
  const box = karte.box + 1;
  if (box === KONTROLL_BOX) {
    // Pro Übung nur einmal zählen, auch wenn sie zurückfällt und erneut gemeistert wird.
    if (!karte.gemeistert) f.gemeistert++;
    f.leitner[schluessel] = { box, faellig: plusTage(tag, KONTROLLE_TAGE), gemeistert: true };
    return 'gemeistert';
  }
  f.leitner[schluessel] = { box, faellig: plusTage(tag, INTERVALLE[box]), ...merker };
  return 'befoerdert';
}

export function faelligeKarten(f: Fortschritt, tag: string): string[] {
  return Object.entries(f.leitner)
    .filter(([, k]) => k.faellig <= tag)
    .sort((a, b) => a[1].box - b[1].box || a[1].faellig.localeCompare(b[1].faellig))
    .map(([s]) => s);
}

/** Lektions-Id eines Leitner-Schlüssels (`<lektions-id>#<schritt>`). */
export function lektionVonSchluessel(schluessel: string): string {
  const i = schluessel.lastIndexOf('#');
  return i < 0 ? schluessel : schluessel.slice(0, i);
}

function gemischt<T>(liste: T[], zufall: () => number): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Lassen sich die übrigen Übungen noch so anordnen, dass keine Lektion zweimal direkt folgt? */
function machbar(rest: string[], vorher: string | null): boolean {
  const zaehler = new Map<string, number>();
  for (const s of rest) zaehler.set(lektionVonSchluessel(s), (zaehler.get(lektionVonSchluessel(s)) ?? 0) + 1);
  for (const [lektion, n] of zaehler) {
    if (n > (lektion === vorher ? Math.floor(rest.length / 2) : Math.ceil(rest.length / 2))) return false;
  }
  return true;
}

/**
 * Stellt die Reihenfolge so um, dass möglichst keine zwei Übungen derselben Lektion direkt
 * hintereinander kommen (Interleaving). Es wird jeweils die früheste passende Übung genommen,
 * damit die Ordnung nach Boxen weitgehend erhalten bleibt.
 */
export function verschraenken(schluessel: string[]): string[] {
  const rest = [...schluessel];
  const ergebnis: string[] = [];
  while (rest.length) {
    const vorher = ergebnis.length ? lektionVonSchluessel(ergebnis[ergebnis.length - 1]) : null;
    const anders = (s: string) => lektionVonSchluessel(s) !== vorher;
    let i = rest.findIndex((s, k) => anders(s) && machbar(rest.filter((_, j) => j !== k), lektionVonSchluessel(s)));
    if (i < 0) i = rest.findIndex(anders);
    if (i < 0) i = 0;
    ergebnis.push(...rest.splice(i, 1));
  }
  return ergebnis;
}

/**
 * Auswahl und Reihenfolge einer Wiederholungssitzung: zuerst niedrige Boxen,
 * innerhalb einer Box gemischt, höchstens `max` Übungen, verschränkt nach Lektion.
 */
export function sitzungsAuswahl(f: Fortschritt, faellig: string[], max: number, zufall: () => number = Math.random): string[] {
  const nachBox = new Map<number, string[]>();
  for (const s of faellig) {
    const box = f.leitner[s]?.box ?? 1;
    nachBox.set(box, [...(nachBox.get(box) ?? []), s]);
  }
  const geordnet = [...nachBox.keys()].sort((a, b) => a - b).flatMap((box) => gemischt(nachBox.get(box)!, zufall));
  return verschraenken(geordnet.slice(0, max));
}

/** Anzahl Karten in den Lern-Boxen 1..BOXEN (die Kontroll-Box zählt nicht mit). */
export function kartenProBox(f: Fortschritt): number[] {
  const zaehler = Array<number>(BOXEN).fill(0);
  for (const k of Object.values(f.leitner)) if (k.box <= BOXEN) zaehler[k.box - 1]++;
  return zaehler;
}

/** Karten, die gemeistert sind und nur noch zur Kontrolle kommen. */
export function kontrollKarten(f: Fortschritt): number {
  return Object.values(f.leitner).filter((k) => k.box >= KONTROLL_BOX).length;
}

export function naechsteFaelligkeit(f: Fortschritt, tag: string): string | undefined {
  const kuenftig = Object.values(f.leitner)
    .map((k) => k.faellig)
    .filter((d) => d > tag)
    .sort();
  return kuenftig[0];
}

/** Bausteine für die Migration: alle Übungs-Schlüssel einer Lektion in Schrittreihenfolge. */
export interface LernpfadLektion {
  lektionId: string;
  schluessel: string[];
}

export const NEUE_KARTEN_PRO_TAG = 15;

/**
 * Für jede abgeschlossene Lektion bekommen alle Übungen ohne Karte eine Karte in Box 2.
 * Die Fälligkeiten werden verteilt: höchstens NEUE_KARTEN_PRO_TAG pro Tag ab morgen,
 * in der Reihenfolge des Lernpfads. Bestehende Karten bleiben unverändert.
 */
export function abgeschlosseneEinplanen(f: Fortschritt, lernpfad: LernpfadLektion[], tag: string): number {
  let n = 0;
  for (const { lektionId, schluessel } of lernpfad) {
    if (!f.lektionen[lektionId]) continue;
    for (const s of schluessel) {
      if (f.leitner[s]) continue;
      f.leitner[s] = { box: 2, faellig: plusTage(tag, 1 + Math.floor(n / NEUE_KARTEN_PRO_TAG)) };
      n++;
    }
  }
  return n;
}
