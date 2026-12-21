// Modul-Check, Lückenübersicht und gewichtetes Mischtraining (ADR 0012).
// Reine Funktionen ohne DOM: Sie bekommen Schlüssel und Leitner-Karten und liefern Auswahl oder Kennzahlen.
// Die Leitner-Regeln selbst (ADR 0010) bleiben in leitner.ts.
import { lektionVonSchluessel, verschraenken } from './leitner';
import type { LeitnerKarte } from './zustand';

/** Höchstens so viele Übungen pro Modul-Check. */
export const MODUL_CHECK_MAX = 10;
/** Ab diesem Anteil richtiger Antworten gilt ein Modul als gefestigt; darunter bekommt eine Lektion Hilfen. */
export const GEFESTIGT_AB = 0.8;
/** Übungen pro „Gezielt üben“-Sitzung. */
export const GEZIELT_MAX = 10;
/** Gewicht im Mischtraining je Box (Index = Box); Box 3 und höher: 1. */
export const BOX_GEWICHT = [1, 3, 2] as const;
/** Übungen ohne Karte kommen in der Wiederholung nicht vor, deshalb holt sie das Mischtraining öfter (ADR 0014). */
export const GEWICHT_OHNE_KARTE = 2;
/** Zusatzgewicht für Übungen aus Lektionen, die Lücken haben (mindestens eine Karte in Box 1). */
export const LUECKEN_ZUSCHLAG = 1;

export interface Kandidat {
  schluessel: string;
  /** Übungstyp; `erklaeren` wird im Modul-Check bevorzugt. */
  typ: string;
}

function gemischt<T>(liste: readonly T[], zufall: () => number): T[] {
  const a = [...liste];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(zufall() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Wählt aus `stufen` (in Vorrangfolge) bis zu `max` Schlüssel. Innerhalb einer Stufe wird jeweils
 * eine Übung aus der Lektion genommen, die bisher am wenigsten vorkommt. So verteilt sich der
 * Check auf möglichst viele Lektionen, und das Ergebnis pro Lektion hat eine Grundlage.
 */
function verteiltWaehlen(stufen: string[][], max: number, zufall: () => number): string[] {
  const gewaehlt: string[] = [];
  const proLektion = new Map<string, number>();
  for (const stufe of stufen) {
    const rest = gemischt(stufe, zufall);
    while (rest.length && gewaehlt.length < max) {
      let besteI = 0;
      let besteN = Infinity;
      rest.forEach((s, i) => {
        const n = proLektion.get(lektionVonSchluessel(s)) ?? 0;
        if (n < besteN) { besteN = n; besteI = i; }
      });
      const [s] = rest.splice(besteI, 1);
      gewaehlt.push(s);
      proLektion.set(lektionVonSchluessel(s), besteN + 1);
    }
  }
  return gewaehlt;
}

/**
 * Übungen für den Modul-Check: höchstens `max`, ohne Erklärschritte (die Kandidaten sind schon Übungen).
 * Vorrang: alle `erklaeren`-Übungen, dann Übungen, die zuletzt falsch oder „eher geraten“ waren
 * (Karte in Box 1, siehe ADR 0010), dann der Rest. Die Reihenfolge wird verschränkt, damit möglichst
 * nie zwei Übungen derselben Lektion direkt hintereinander kommen.
 */
export function modulCheckAuswahl(
  kandidaten: Kandidat[],
  leitner: Record<string, LeitnerKarte>,
  max = MODUL_CHECK_MAX,
  zufall: () => number = Math.random,
): string[] {
  const erklaeren: string[] = [];
  const schwach: string[] = [];
  const rest: string[] = [];
  for (const k of kandidaten) {
    if (k.typ === 'erklaerung') continue;
    if (k.typ === 'erklaeren') erklaeren.push(k.schluessel);
    else if (leitner[k.schluessel]?.box === 1) schwach.push(k.schluessel);
    else rest.push(k.schluessel);
  }
  return verschraenken(gemischt(verteiltWaehlen([erklaeren, schwach, rest], max, zufall), zufall));
}

/** Lektionen mit mindestens einer Karte in Box 1. */
export function lektionenMitLuecken(leitner: Record<string, LeitnerKarte>): Set<string> {
  const ids = new Set<string>();
  for (const [s, k] of Object.entries(leitner)) if (k.box === 1) ids.add(lektionVonSchluessel(s));
  return ids;
}

/** Gewicht einer Übung im Mischtraining: Box 1 → 3, Box 2 oder ohne Karte → 2, sonst 1; plus Zuschlag bei Lektionen mit Lücken. */
export function trainingsGewicht(karte: LeitnerKarte | undefined, lektionHatLuecken: boolean): number {
  const basis = !karte ? GEWICHT_OHNE_KARTE : karte.box < BOX_GEWICHT.length ? BOX_GEWICHT[karte.box] : 1;
  return basis + (lektionHatLuecken ? LUECKEN_ZUSCHLAG : 0);
}

/**
 * Gewichtete Stichprobe ohne Zurücklegen (Efraimidis-Spirakis: Schlüssel u^(1/w), die grössten gewinnen).
 * Schwache Übungen kommen öfter dran, jede Übung bleibt aber möglich. Ergebnis verschränkt nach Lektion.
 */
export function trainingsAuswahl(
  schluessel: string[],
  leitner: Record<string, LeitnerKarte>,
  anzahl: number,
  zufall: () => number = Math.random,
): string[] {
  const luecken = lektionenMitLuecken(leitner);
  const bewertet = schluessel.map((s) => {
    const w = trainingsGewicht(leitner[s], luecken.has(lektionVonSchluessel(s)));
    return { s, rang: Math.pow(Math.max(zufall(), Number.MIN_VALUE), 1 / w) };
  });
  bewertet.sort((a, b) => b.rang - a.rang);
  return verschraenken(bewertet.slice(0, anzahl).map((x) => x.s));
}

/** „Gezielt üben“: Übungen einer Lektion, schwache zuerst (niedrige Box, dann früher fällig), höchstens `max`. */
export function gezieltAuswahl(
  schluessel: string[],
  leitner: Record<string, LeitnerKarte>,
  max = GEZIELT_MAX,
  zufall: () => number = Math.random,
): string[] {
  // Ohne Karte zählt wie Box 2: noch nie geprüft, aber nicht als falsch bekannt.
  const box = (s: string) => leitner[s]?.box ?? 2;
  const faellig = (s: string) => leitner[s]?.faellig ?? '9999-12-31';
  return gemischt(schluessel, zufall)
    .sort((a, b) => box(a) - box(b) || faellig(a).localeCompare(faellig(b)))
    .slice(0, max);
}

export interface Luecke {
  lektionId: string;
  /** Übungen in Box 1: zuletzt falsch oder „eher geraten“. */
  box1: number;
  /** Übungen in Box 2. */
  box2: number;
  /** Davon heute fällig (Box 1 und 2). */
  faellig: number;
  /** Alle Karten dieser Lektion. */
  karten: number;
}

/**
 * Lückenübersicht: Lektionen mit mindestens einer Karte in Box 1, die dringendsten zuerst.
 * Dringlichkeit: mehr Übungen in Box 1, dann grösserer Anteil in Box 1, dann mehr in Box 2.
 * Die App speichert nicht, wann eine Antwort „eher geraten“ war; Box 1 deckt falsch und geraten ab (ADR 0010).
 */
export function lueckenListe(leitner: Record<string, LeitnerKarte>, tag: string): Luecke[] {
  const nachLektion = new Map<string, Luecke>();
  for (const [s, k] of Object.entries(leitner)) {
    const id = lektionVonSchluessel(s);
    const l = nachLektion.get(id) ?? { lektionId: id, box1: 0, box2: 0, faellig: 0, karten: 0 };
    l.karten++;
    if (k.box === 1) l.box1++;
    if (k.box === 2) l.box2++;
    if (k.box <= 2 && k.faellig <= tag) l.faellig++;
    nachLektion.set(id, l);
  }
  return [...nachLektion.values()]
    .filter((l) => l.box1 > 0)
    .sort((a, b) => b.box1 - a.box1 || b.box1 / b.karten - a.box1 / a.karten || b.box2 - a.box2 || a.lektionId.localeCompare(b.lektionId));
}

export interface LektionsAnteil {
  lektionId: string;
  richtig: number;
  gesamt: number;
}

/** Anteil richtiger Antworten pro Lektion, in der Reihenfolge des ersten Auftretens oder von `reihenfolge`. */
export function anteilProLektion(antworten: { schluessel: string; korrekt: boolean }[], reihenfolge?: string[]): LektionsAnteil[] {
  const m = new Map<string, LektionsAnteil>();
  for (const id of reihenfolge ?? []) m.set(id, { lektionId: id, richtig: 0, gesamt: 0 });
  for (const a of antworten) {
    const id = lektionVonSchluessel(a.schluessel);
    const e = m.get(id) ?? { lektionId: id, richtig: 0, gesamt: 0 };
    e.gesamt++;
    if (a.korrekt) e.richtig++;
    m.set(id, e);
  }
  return [...m.values()].filter((e) => e.gesamt > 0);
}
