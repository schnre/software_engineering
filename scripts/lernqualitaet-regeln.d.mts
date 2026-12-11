// Typen für scripts/lernqualitaet-regeln.mjs (für die Tests in tests/lernqualitaet.test.ts).

export type Kennung =
  | 'Q-LAENGE' | 'Q-LAENGE-LEKTION' | 'Q-FEST' | 'Q-BEGRUENDUNG'
  | 'Q-THEORIE' | 'Q-TIPP' | 'Q-ERKLAEREN' | 'Q-BAUSTEINE';

export interface Ausnahme { lektion: string; schritt?: number; regel: Kennung | string; grund: string }
export interface Konfig { laengeFaktor: number; begruendungMinWoerter: number; strikt: number[]; ausnahmen: Ausnahme[] }
export interface Verstoss { regel: Kennung; lektion?: string; phase: number; schritt?: number; text: string }
export interface RateQuoten { uebungen: number; laengste: number; festA: number; zufall: number }
export interface PhasenBericht {
  phase: number; strikt: boolean; lektionen: number; mitTheorie: number; uebungen: number; mitTipp: number;
  verstoesse: Record<Kennung, number>; anzahl: number; rateQuoten: RateQuoten;
}
export interface Bericht {
  konfig: { laengeFaktor: number; begruendungMinWoerter: number; strikt: number[] };
  erklaerenGeprueft: boolean;
  phasen: PhasenBericht[];
  lektionen: { lektion: string; phase: number; verstoesse: { regel: Kennung; schritt?: number; text: string }[] }[];
  phasenVerstoesse: Verstoss[];
  ausnahmen: (Ausnahme & { genutzt: boolean })[];
  summe: Record<Kennung | 'gesamt', number>;
  rateQuoten: RateQuoten;
}
interface Optionen { schrittTypen?: Set<string> }
type LektionLike = { id: string; phase: number; schritte: unknown[]; theorie?: unknown };

export const REGELN: { kennung: Kennung; ebene: 'schritt' | 'lektion'; beschreibung: string }[];
export const KENNUNGEN: Kennung[];
export const STANDARD_KONFIG: Readonly<Konfig>;
export function textLaenge(text: string): number;
export function woerter(text: string | undefined): number;
export function einfachKorrekt(s: unknown): number | undefined;
export function richtigeIstLaengste(s: unknown): boolean;
export function pruefeKonfig(k: unknown): string[];
export function schrittTypenAusSchema(schema: unknown): Set<string>;
export function pruefeLektion(l: LektionLike, konfig?: Konfig, optionen?: Optionen): Verstoss[];
export function pruefePhase(phase: number, lektionen: LektionLike[], konfig?: Konfig): Verstoss[];
export function rateQuoten(lektionen: LektionLike[]): RateQuoten;
export function bericht(lektionen: LektionLike[], konfig?: Konfig, optionen?: Optionen & { phase?: number }): Bericht;
export function striktVerstoesse(b: Bericht): string[];
export function formatiereBericht(b: Bericht): string;
