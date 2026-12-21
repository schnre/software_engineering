// Struktur des gespeicherten Fortschritts und Normalisierung (auch für den Import).
import { abgeschlosseneEinplanen, KONTROLL_BOX, type LernpfadLektion } from './leitner';

export interface LektionsFortschritt {
  abgeschlossenAm: string;
  besteGenauigkeit: number;
  durchgaenge: number;
}

export interface LeitnerKarte {
  box: number; // 1..5 Lern-Boxen, 6 = gemeistert (Kontrolle nach 90 Tagen)
  faellig: string; // YYYY-MM-DD
  /** Wurde schon einmal gemeistert (zählt in `Fortschritt.gemeistert` nur einmal). */
  gemeistert?: true;
}

/** Bestes Ergebnis eines Modul-Checks (ADR 0012). Gefestigt ab GEFESTIGT_AB. */
export interface ModulCheckStand {
  /** Bester Anteil richtiger Antworten, 0..1. */
  beste: number;
  /** Tag des letzten Durchgangs. */
  am: string;
  durchgaenge: number;
}

export interface Streak {
  aktuell: number;
  laengste: number;
  letzterTag: string | null;
}

export type Thema = 'system' | 'hell' | 'dunkel';

export interface Einstellungen {
  thema: Thema;
  erkunden: boolean; // alle Lektionen freischalten
  tagesziel: number; // XP pro Tag
}

export const TAGESZIELE = [10, 20, 35, 50];

export const VERSION = 3;

export interface Fortschritt {
  version: 3;
  xp: number;
  lektionen: Record<string, LektionsFortschritt>;
  streak: Streak;
  leitner: Record<string, LeitnerKarte>;
  gemeistert: number;
  perfekt: number; // fehlerfrei abgeschlossene Lektionsdurchgänge
  aktivitaet: Record<string, number>; // Tag -> XP
  einstellungen: Einstellungen;
  /**
   * Modul-Id -> bestes Ergebnis des Modul-Checks. Im gespeicherten Format optional:
   * Ältere Stände ohne das Feld laden ohne Versionssprung (ADR 0012).
   */
  modulChecks: Record<string, ModulCheckStand>;
}

export function leererFortschritt(): Fortschritt {
  return {
    version: 3,
    xp: 0,
    lektionen: {},
    streak: { aktuell: 0, laengste: 0, letzterTag: null },
    leitner: {},
    gemeistert: 0,
    perfekt: 0,
    aktivitaet: {},
    einstellungen: { thema: 'system', erkunden: false, tagesziel: 20 },
    modulChecks: {},
  };
}

const TAG = /^\d{4}-\d{2}-\d{2}$/;

function istObjekt(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null && !Array.isArray(x);
}

function zahl(x: unknown, standard: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  return typeof x === 'number' && Number.isFinite(x) ? Math.min(max, Math.max(min, x)) : standard;
}

// Version 1 stammt aus der Zeit vor der Umnummerierung der Phasen (ADR 0008).
// Alte Phase -> neue Phase. Phasen 1 und 2 sind unverändert.
const PHASEN_V1: Record<string, string> = { '3': '4', '4': '5', '5': '8', '6': '9', '7': '10', '8': '13' };

/** Schreibt Lektions-Ids (und Schlüssel, die mit einer Lektions-Id beginnen) auf die aktuelle Nummerierung um. */
export function idAusVersion1(id: string): string {
  return id.replace(/^p(\d+)-/, (treffer, phase: string) => (PHASEN_V1[phase] ? `p${PHASEN_V1[phase]}-` : treffer));
}

/** Was die Migration von Version 1 und 2 braucht: den Lernpfad und den heutigen Tag. */
export interface MigrationsKontext {
  lernpfad: LernpfadLektion[];
  heute: string;
}

/**
 * Nimmt beliebige Daten entgegen und liefert einen gültigen Fortschritt (oder wirft).
 * Mit `kontext` werden Daten aus Version 1 und 2 migriert: Bis Version 2 kamen nur falsch
 * beantwortete Übungen in die Boxen; jetzt wird jede abgeschlossene Lektion auf
 * KARTEN_PRO_LEKTION Karten aufgefüllt (ADR 0010, ADR 0014).
 */
export function normalisieren(roh: unknown, kontext?: MigrationsKontext): Fortschritt {
  if (!istObjekt(roh) || (roh.version !== 1 && roh.version !== 2 && roh.version !== 3)) {
    throw new Error('Unbekanntes Fortschrittsformat.');
  }
  const id = roh.version === 1 ? idAusVersion1 : (x: string) => x;
  const f = leererFortschritt();
  f.xp = Math.round(zahl(roh.xp, 0));
  f.gemeistert = Math.round(zahl(roh.gemeistert, 0));
  f.perfekt = Math.round(zahl(roh.perfekt, 0));

  if (istObjekt(roh.lektionen)) {
    for (const [alt, l] of Object.entries(roh.lektionen)) {
      if (!istObjekt(l) || typeof l.abgeschlossenAm !== 'string' || !TAG.test(l.abgeschlossenAm)) continue;
      f.lektionen[id(alt)] = {
        abgeschlossenAm: l.abgeschlossenAm,
        besteGenauigkeit: zahl(l.besteGenauigkeit, 0, 0, 1),
        durchgaenge: Math.round(zahl(l.durchgaenge, 1, 1)),
      };
    }
  }
  if (istObjekt(roh.streak)) {
    const s = roh.streak;
    f.streak = {
      aktuell: Math.round(zahl(s.aktuell, 0)),
      laengste: Math.round(zahl(s.laengste, 0)),
      letzterTag: typeof s.letzterTag === 'string' && TAG.test(s.letzterTag) ? s.letzterTag : null,
    };
  }
  if (istObjekt(roh.leitner)) {
    for (const [k, karte] of Object.entries(roh.leitner)) {
      if (!istObjekt(karte) || typeof karte.faellig !== 'string' || !TAG.test(karte.faellig)) continue;
      f.leitner[id(k)] = {
        box: Math.round(zahl(karte.box, 1, 1, KONTROLL_BOX)),
        faellig: karte.faellig,
        ...(karte.gemeistert === true ? { gemeistert: true as const } : {}),
      };
    }
  }
  if (istObjekt(roh.aktivitaet)) {
    for (const [tag, xp] of Object.entries(roh.aktivitaet)) {
      if (TAG.test(tag)) f.aktivitaet[tag] = Math.round(zahl(xp, 0));
    }
  }
  if (istObjekt(roh.einstellungen)) {
    const e = roh.einstellungen;
    if (e.thema === 'hell' || e.thema === 'dunkel' || e.thema === 'system') f.einstellungen.thema = e.thema;
    f.einstellungen.erkunden = e.erkunden === true;
    if (typeof e.tagesziel === 'number' && TAGESZIELE.includes(e.tagesziel)) f.einstellungen.tagesziel = e.tagesziel;
  }
  if (istObjekt(roh.modulChecks)) {
    for (const [modul, m] of Object.entries(roh.modulChecks)) {
      if (!istObjekt(m) || typeof m.am !== 'string' || !TAG.test(m.am)) continue;
      f.modulChecks[modul] = {
        beste: zahl(m.beste, 0, 0, 1),
        am: m.am,
        durchgaenge: Math.round(zahl(m.durchgaenge, 1, 1)),
      };
    }
  }
  if (roh.version !== VERSION && kontext) abgeschlosseneEinplanen(f, kontext.lernpfad, kontext.heute);
  return f;
}
