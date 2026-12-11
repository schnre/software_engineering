// Datentypen der Lerninhalte. Spiegeln schema/lesson.schema.json.

export type Sprache =
  | 'cpp' | 'c' | 'bash' | 'cmake' | 'make' | 'yaml' | 'groovy' | 'json'
  | 'asm' | 'starlark' | 'python' | 'linker' | 'text';

export interface Anmerkung {
  zeile: number;
  text: string;
}

export interface CodeBlock {
  sprache: Sprache;
  datei?: string;
  zeilen: string[];
  anmerkungen?: Anmerkung[];
}

export interface Terminal {
  befehl?: string;
  ausgabe: string[];
}

export interface Tabelle {
  kopf: string[];
  zeilen: string[][];
}

export interface Diagramm {
  knoten: string[];
  beschriftung?: string;
}

interface SchrittBasis {
  id?: string;
  hinweis?: string;
}

export interface Erklaerung extends SchrittBasis {
  typ: 'erklaerung';
  titel?: string;
  text: string;
  code?: CodeBlock;
  terminal?: Terminal;
  tabelle?: Tabelle;
  diagramm?: Diagramm;
}

interface AuswahlBasis extends SchrittBasis {
  frage: string;
  optionen: string[];
  korrekt: number | number[];
  erklaerung: string;
  begruendungen?: string[];
  fest?: boolean;
}

export interface MultipleChoice extends AuswahlBasis {
  typ: 'multiple-choice';
  code?: CodeBlock;
}

export interface CodeLesen extends AuswahlBasis {
  typ: 'code-lesen';
  code: CodeBlock;
}

export interface TerminalDeuten extends AuswahlBasis {
  typ: 'terminal-deuten';
  terminal: Terminal;
  code?: CodeBlock;
}

export interface Luecke {
  loesungen: string[];
}

export interface Lueckentext extends SchrittBasis {
  typ: 'lueckentext';
  frage: string;
  text?: string;
  code?: CodeBlock;
  luecken: Luecke[];
  auswahl?: string[];
  erklaerung: string;
}

export interface Reihenfolge extends SchrittBasis {
  typ: 'reihenfolge';
  frage: string;
  elemente: string[];
  erklaerung: string;
}

export interface Paar {
  links: string;
  rechts: string;
}

export interface Zuordnen extends SchrittBasis {
  typ: 'zuordnen';
  frage: string;
  paare: Paar[];
  erklaerung: string;
}

export interface FehlerFinden extends SchrittBasis {
  typ: 'fehler-finden';
  frage: string;
  code: CodeBlock;
  fehlerZeile: number;
  erklaerung: string;
}

/**
 * Selbsterklärung: Der Lernende formuliert eine Antwort in eigenen Worten, vergleicht sie
 * mit der Musterantwort und hakt ab, welche Kernpunkte er getroffen hat (ADR 0011).
 */
export interface Erklaeren extends SchrittBasis {
  typ: 'erklaeren';
  frage: string;
  code?: CodeBlock;
  terminal?: Terminal;
  /** 2–4 konkrete, einzeln prüfbare Aussagen, je höchstens etwa 15 Wörter. */
  kernpunkte: string[];
  /** Markdown, 2–5 Sätze, höchstens etwa 80 Wörter. */
  musterantwort: string;
  /** Optionale Vertiefung, erscheint nach der Selbstbewertung im Feedback. */
  erklaerung?: string;
}

export type Uebung =
  | MultipleChoice | CodeLesen | TerminalDeuten | Lueckentext
  | Reihenfolge | Zuordnen | FehlerFinden | Erklaeren;

export type Schritt = Erklaerung | Uebung;
export type SchrittTyp = Schritt['typ'];

export interface Labor {
  titel?: string;
  anleitung: string;
  befehle?: string[];
  beobachtung?: string;
}

export interface Begriff {
  begriff: string;
  englisch?: string;
  erklaerung: string;
}

export interface Link {
  titel: string;
  url: string;
}

/**
 * Kurzer Theorieteil vor der ersten Übung (Advance Organizer).
 * Bewusst ein eigenes Feld und kein Schritt: Die Leitner-Schlüssel basieren auf der
 * Schrittposition und dürfen sich durch Theorie nicht verschieben.
 */
export interface Theorie {
  /** Welches Problem löst das, woher kommt es? 1–3 Sätze. */
  warum: string;
  /** Kernidee in Markdown, höchstens etwa 150 Wörter. */
  kern: string;
  code?: CodeBlock;
  tabelle?: Tabelle;
  /** Ein Satz zum Mitnehmen. */
  merksatz: string;
  /** ids von Spickzetteln unter content/spickzettel. */
  spickzettel?: string[];
}

export interface Lektion {
  id: string;
  phase: number;
  modul: string;
  titel: string;
  lernziele: string[];
  dauerMinuten: number;
  schritte: Schritt[];
  praxis: string;
  theorie?: Theorie;
  labor?: Labor;
  begriffe?: Begriff[];
  weiterlesen?: Link[];
}

export interface EntscheidungsZeile {
  wenn: string;
  dann: string;
  /** id eines Eintrags desselben Spickzettels. */
  eintrag?: string;
}

export interface SpickzettelEintrag {
  id: string;
  name: string;
  kategorie?: string;
  kurz: string;
  problem?: string;
  wann?: string[];
  nichtWann?: string[];
  code?: CodeBlock;
  kosten?: string;
  /** ids anderer Einträge desselben Spickzettels. */
  verwandt?: string[];
  /** Lektions-ids. */
  lektionen?: string[];
}

/** Nachschlagekarten zu einem Thema. Spiegelt schema/spickzettel.schema.json. */
export interface Spickzettel {
  id: string;
  titel: string;
  untertitel?: string;
  phasen?: number[];
  einleitung: string;
  entscheidung?: { frage: string; zeilen: EntscheidungsZeile[] };
  eintraege: SpickzettelEintrag[];
}

export interface Modul {
  id: string;
  titel: string;
  beschreibung?: string;
  lektionen: string[];
  geplant?: string[];
}

export interface Phase {
  nummer: number;
  titel: string;
  beschreibung: string;
  module: Modul[];
  /** Symbol für die Darstellung, z. B. ein Emoji. */
  icon?: string;
  /** Farbton (0–360) für die Farbgebung der Phase. */
  farbe?: number;
}

export interface Curriculum {
  titel: string;
  phasen: Phase[];
}

export function istInteraktiv(s: Schritt): s is Uebung {
  return s.typ !== 'erklaerung';
}
