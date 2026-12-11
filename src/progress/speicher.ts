// localStorage-Zugriff. Jeder Zugriff ist abgesichert: Ist der Speicher nicht verfügbar
// (privates Fenster, blockierte Website-Daten), läuft die App mit dem Fortschritt im Arbeitsspeicher weiter.
import { leererFortschritt, normalisieren, VERSION, type Fortschritt, type MigrationsKontext } from './zustand';

const SCHLUESSEL = 'engineering-academy:fortschritt:v1';

let verfuegbar = true;

export function speicherVerfuegbar(): boolean {
  return verfuegbar;
}

/** Lädt den Fortschritt. Ältere Versionen werden mit dem Kontext migriert und sofort zurückgeschrieben. */
export function laden(kontext: MigrationsKontext): Fortschritt {
  let roh: string | null;
  try {
    roh = localStorage.getItem(SCHLUESSEL);
  } catch {
    verfuegbar = false;
    return leererFortschritt();
  }
  if (!roh) return leererFortschritt();
  try {
    const daten: unknown = JSON.parse(roh);
    const f = normalisieren(daten, kontext);
    if ((daten as { version?: unknown }).version !== VERSION) speichern(f);
    return f;
  } catch {
    return leererFortschritt(); // beschädigte Daten: neu beginnen, Speicher bleibt nutzbar
  }
}

export function speichern(f: Fortschritt): void {
  try {
    localStorage.setItem(SCHLUESSEL, JSON.stringify(f));
    verfuegbar = true;
  } catch {
    verfuegbar = false;
  }
}

export function loeschen(): void {
  try {
    localStorage.removeItem(SCHLUESSEL);
  } catch {
    verfuegbar = false;
  }
}
