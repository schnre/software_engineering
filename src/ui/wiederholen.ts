// Wiederholen: fällige Leitner-Karten und freies Mischtraining (Interleaving über Module hinweg).
import { curriculum, eintrag, uebung, uebungenVon } from '../engine/content';
import { neueAbzeichen } from '../progress/abzeichen';
import { wiederholungAbschliessen } from '../progress/aktionen';
import { heute } from '../progress/datum';
import {
  BOXEN, INTERVALLE, KARTEN_PRO_LEKTION, KONTROLLE_TAGE, faelligeKarten, kartenProBox, kontrollKarten, naechsteFaelligkeit, sitzungsAuswahl,
  ueberzaehligeKarten,
} from '../progress/leitner';
import { lueckenListe, trainingsAuswahl, type Luecke } from '../progress/modulcheck';
import { aendern, aktuelleAbzeichen, zustand } from './app';
import { h, leeren } from './dom';
import { ergebnisAnsicht } from './ergebnis';
import { icon } from './icons';
import { lueckenAktionen } from './modulcheck';
import { sitzungAnsicht, type SitzungsElement } from './sitzung';
import { theorieOeffner } from './theorie';

const MAX_PRO_SITZUNG = 12;
/** So viele Lücken sind sofort sichtbar, der Rest ist eingeklappt. */
export const LUECKEN_SICHTBAR = 8;
/** Ab dieser Box werden Lückentexte ohne Bausteine abgefragt (freier Abruf statt Wiedererkennen). */
export const SCHWER_AB_BOX = 3;

const tage = (n: number) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;
const uebungen = (n: number) => `${n} ${n === 1 ? 'Übung' : 'Übungen'}`;

function lueckenEintrag(l: Luecke): HTMLElement {
  const titel = eintrag(l.lektionId)!.lektion.titel;
  const details = [`${uebungen(l.box1)} in Box 1`, l.box2 ? `${l.box2} in Box 2` : '', l.faellig ? `${l.faellig} heute fällig` : '']
    .filter(Boolean).join(' · ');
  return h('li', { class: 'luecke' },
    h('div', { class: 'luecke-text' },
      h('strong', {}, titel),
      h('span', { class: 'hinweis-klein' }, details)),
    lueckenAktionen(l.lektionId));
}

/** „Deine Lücken“: Lektionen mit Übungen in Box 1, die dringendsten zuerst (ADR 0012). */
function lueckenAbschnitt(): HTMLElement {
  const f = zustand();
  const liste = lueckenListe(f.leitner, heute()).filter((l) => eintrag(l.lektionId));
  const sichtbar = liste.slice(0, LUECKEN_SICHTBAR);
  const rest = liste.slice(LUECKEN_SICHTBAR);
  const leer = Object.keys(f.leitner).length
    ? 'Keine Lücken! Nichts liegt gerade in Box 1: Alles, was du zuletzt beantwortet hast, sass. Weiter so.'
    : 'Noch keine Lücken. Sobald du Übungen beantwortest, siehst du hier, welche Lektionen du dir nochmals ansehen solltest.';
  return h('section', { class: 'karte luecken', 'aria-labelledby': 'luecken-titel' },
    h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('ziel')), h('h2', { id: 'luecken-titel' }, 'Deine Lücken')),
    liste.length
      ? [h('p', { class: 'hinweis-klein' }, 'Lektionen mit Übungen in Box 1, also zuletzt falsch oder eher geraten. Die dringendsten stehen oben.'),
         h('ul', { class: 'luecken-liste' }, sichtbar.map(lueckenEintrag)),
         rest.length
           ? h('details', { class: 'luecken-mehr' },
               h('summary', {}, `${rest.length} weitere ${rest.length === 1 ? 'Lektion' : 'Lektionen'} anzeigen`),
               h('ul', { class: 'luecken-liste' }, rest.map(lueckenEintrag)))
           : null]
      : h('p', { class: 'leer-hinweis luecken-leer' }, icon('haken'), h('span', {}, leer)));
}

export function wiederholenAnsicht(ziel: HTMLElement): void {
  const f = zustand();
  const tag = heute();
  const faellig = faelligeKarten(f, tag).filter((s) => uebung(s));
  const boxen = kartenProBox(f);
  const kontrolle = kontrollKarten(f);
  const maxBox = Math.max(1, ...boxen, kontrolle);
  const weitere = Math.max(0, faellig.length - MAX_PRO_SITZUNG);
  const naechste = naechsteFaelligkeit(f, tag);
  const abgeschlossen = Object.keys(f.lektionen);

  const phasenAuswahl = h('select', { id: 'training-phase', class: 'auswahlfeld' },
    h('option', { value: '' }, 'Alle abgeschlossenen Lektionen'),
    curriculum.phasen
      .filter((p) => p.module.some((m) => m.lektionen.some((id) => f.lektionen[id])))
      .map((p) => h('option', { value: String(p.nummer) }, `${p.icon ?? ''} Phase ${p.nummer}: ${p.titel}`)),
  );

  ziel.append(h('div', { class: 'ansicht' },
    h('p', { class: 'ueberzeile' }, 'Langzeitgedächtnis'),
    h('h1', {}, 'Wiederholen'),
    h('p', { class: 'einleitung' }, 'Abrufen festigt Wissen stärker als erneutes Lesen. Falsche und geratene Übungen kommen in Box 1, dazu pro Lektion einige sicher gewusste in Box 2. Mit jeder sicheren Antwort steigt eine Übung eine Box auf, mit immer längeren Abständen. Ab Box 3 kommen Lückentexte ohne Bausteine.'),
    h('section', { class: 'karte' },
      h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('wiederholen')), h('h2', {}, 'Wiederholungs-Boxen')),
      h('ol', { class: 'boxen', 'aria-label': 'Übungen pro Box' }, boxen.map((n, i) =>
        h('li', { class: 'box' },
          h('span', { class: 'box-zahl' }, String(n)),
          h('span', { class: 'box-saeule', style: `height:${12 + (n / maxBox) * 90}px; opacity:${0.45 + i * 0.12}`, 'aria-hidden': 'true' }),
          h('span', { class: 'box-name' }, `Box ${i + 1}`),
          h('span', { class: 'box-intervall' }, tage(INTERVALLE[i + 1])))),
        h('li', { class: 'box box-kontrolle' },
          h('span', { class: 'box-zahl' }, String(kontrolle)),
          h('span', { class: 'box-saeule', style: `height:${12 + (kontrolle / maxBox) * 90}px`, 'aria-hidden': 'true' }),
          h('span', { class: 'box-name', title: 'Gemeistert' }, 'Meister'),
          h('span', { class: 'box-intervall' }, tage(KONTROLLE_TAGE)))),
      h('p', { class: 'hinweis-klein' }, `${f.gemeistert} ${f.gemeistert === 1 ? 'Übung' : 'Übungen'} gemeistert (in Box ${BOXEN} sicher gewusst). Gemeisterte Übungen kommen alle ${KONTROLLE_TAGE} Tage zur Kontrolle; wer sie dann nicht mehr weiss, beginnt wieder in Box 1.`),
      faellig.length
        ? [h('button', { type: 'button', class: 'knopf knopf-primaer knopf-gross', onClick: () => starten('leitner') },
            icon('wiederholen'), `${Math.min(faellig.length, MAX_PRO_SITZUNG)} fällige ${faellig.length === 1 ? 'Übung' : 'Übungen'} wiederholen`),
           weitere ? h('p', { class: 'hinweis-klein wiederholen-weitere' }, `Danach noch ${weitere} fällig. Die dringendsten kommen zuerst.`) : null,
           weitere ? entlastenAngebot() : null]
        : h('p', { class: 'leer-hinweis' }, naechste
            ? `Alles erledigt. Die nächste Wiederholung ist am ${new Date(naechste).toLocaleDateString('de-CH')} fällig.`
            : 'Keine Übungen fällig. Was du in einer Lektion übst, erscheint hier automatisch wieder.'),
    ),
    lueckenAbschnitt(),
    h('section', { class: 'karte' },
      h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('mischen')), h('h2', {}, 'Mischtraining')),
      h('p', {}, 'Übungen aus abgeschlossenen Lektionen, bunt gemischt. Das Wechseln zwischen Themen ist anstrengender, und genau deshalb wirksam. Schwache Übungen (niedrige Boxen, Lektionen mit Lücken) kommen öfter dran.'),
      abgeschlossen.length
        ? [h('label', { for: 'training-phase', class: 'label' }, 'Auswahl'), phasenAuswahl,
           h('button', { type: 'button', class: 'knopf knopf-sekundaer knopf-gross', onClick: () => starten('training') }, icon('mischen'), '10 gemischte Übungen')]
        : h('p', { class: 'leer-hinweis' }, 'Schliesse zuerst eine Lektion ab.'),
    ),
  ));

  /**
   * Ist mehr als eine Runde fällig, kann man überzählige, sicher gewusste Karten herausnehmen (ADR 0014).
   * Das betrifft vor allem Stapel aus der Zeit, als jede Übung eine Karte bekam.
   */
  function entlastenAngebot(): HTMLElement | null {
    const n = ueberzaehligeKarten(f, (s) => uebung(s)?.schritt.typ).length;
    if (!n) return null;
    return h('div', { class: 'wiederholen-entlasten' },
      h('p', { class: 'hinweis-klein' }, `Zu viel auf einmal? ${uebungen(n)} kannst du herausnehmen: Pro Lektion bleiben mindestens ${KARTEN_PRO_LEKTION} Übungen, alles aus Box 1 und alles Gemeisterte bleibt. Die übrigen kommen weiter im Mischtraining und im Modul-Check vor.`),
      h('button', { type: 'button', class: 'knopf knopf-sekundaer knopf-klein', onClick: () => {
        if (!confirm(`${uebungen(n)} aus der Wiederholung nehmen? Box und Fälligkeit dieser Übungen gehen verloren.`)) return;
        aendern((fs) => { for (const s of ueberzaehligeKarten(fs, (x) => uebung(x)?.schritt.typ)) delete fs.leitner[s]; });
        leeren(ziel);
        wiederholenAnsicht(ziel);
      } }, 'Stapel entlasten'));
  }

  function starten(modus: 'leitner' | 'training') {
    let elemente: SitzungsElement[];
    if (modus === 'leitner') {
      elemente = sitzungsAuswahl(f, faellig, MAX_PRO_SITZUNG, tag).map((s) => {
        const u = uebung(s)!;
        return {
          schritt: u.schritt, schluessel: s, herkunft: u.lektion.titel,
          schwer: (f.leitner[s]?.box ?? 1) >= SCHWER_AB_BOX, theorie: theorieOeffner(u.lektion.id),
        };
      });
    } else {
      const phase = phasenAuswahl.value;
      const ids = abgeschlossen.filter((id) => !phase || id.startsWith(`p${phase}-`));
      elemente = trainingsAuswahl(uebungenVon(ids).map((u) => u.schluessel), f.leitner, 10).map((s) => {
        const u = uebung(s)!;
        return { schritt: u.schritt, schluessel: s, herkunft: u.lektion.titel, theorie: theorieOeffner(u.lektion.id) };
      });
    }
    if (!elemente.length) return;
    leeren(ziel);
    ziel.append(sitzungAnsicht({
      titel: modus === 'leitner' ? 'Wiederholung' : 'Mischtraining',
      elemente,
      maxWiederholungen: 0,
      abbrechen: () => { leeren(ziel); wiederholenAnsicht(ziel); },
      abschluss: (antworten, buehne) => {
        const vorher = aktuelleAbzeichen();
        let ergebnis!: ReturnType<typeof wiederholungAbschliessen>;
        aendern((fs) => { ergebnis = wiederholungAbschliessen(fs, antworten, heute(), modus); });
        buehne.append(ergebnisAnsicht(modus === 'leitner' ? 'Wiederholung abgeschlossen!' : 'Training abgeschlossen!', ergebnis, [
          { text: 'Zum Lernpfad', href: '#/', primaer: true },
          { text: 'Zurück zu Wiederholen', href: '#/wiederholen?neu=' + Date.now() },
        ], [], neueAbzeichen(vorher, aktuelleAbzeichen())));
      },
    }));
  }
}
