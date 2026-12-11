// Wiederholen: fällige Leitner-Karten und freies Mischtraining (Interleaving über Module hinweg).
import { curriculum, uebung, uebungenVon } from '../engine/content';
import { neueAbzeichen } from '../progress/abzeichen';
import { wiederholungAbschliessen } from '../progress/aktionen';
import { heute } from '../progress/datum';
import { BOXEN, INTERVALLE, KONTROLLE_TAGE, faelligeKarten, kartenProBox, kontrollKarten, naechsteFaelligkeit, sitzungsAuswahl } from '../progress/leitner';
import { aendern, aktuelleAbzeichen, zustand } from './app';
import { h, leeren, mischen } from './dom';
import { ergebnisAnsicht } from './ergebnis';
import { icon } from './icons';
import { sitzungAnsicht, type SitzungsElement } from './sitzung';

const MAX_PRO_SITZUNG = 12;
/** Ab dieser Box werden Lückentexte ohne Bausteine abgefragt (freier Abruf statt Wiedererkennen). */
export const SCHWER_AB_BOX = 3;

const tage = (n: number) => `${n} ${n === 1 ? 'Tag' : 'Tage'}`;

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
    h('p', { class: 'einleitung' }, 'Abrufen festigt Wissen stärker als erneutes Lesen. Jede Übung kommt in die Boxen: Falsche und geratene Antworten in Box 1, sicher gewusste in Box 2. Mit jeder sicheren Antwort steigt eine Übung eine Box auf, mit immer längeren Abständen. Ab Box 3 kommen Lückentexte ohne Bausteine.'),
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
           weitere ? h('p', { class: 'hinweis-klein wiederholen-weitere' }, `Danach noch ${weitere} fällig. Sie kommen in der nächsten Runde.`) : null]
        : h('p', { class: 'leer-hinweis' }, naechste
            ? `Alles erledigt. Die nächste Wiederholung ist am ${new Date(naechste).toLocaleDateString('de-CH')} fällig.`
            : 'Keine Übungen fällig. Jede Übung, die du in einer Lektion beantwortest, erscheint hier automatisch wieder.'),
    ),
    h('section', { class: 'karte' },
      h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('mischen')), h('h2', {}, 'Mischtraining')),
      h('p', {}, 'Zufällige Übungen aus abgeschlossenen Lektionen, bunt gemischt. Das Wechseln zwischen Themen ist anstrengender, und genau deshalb wirksam. Falsche und geratene Antworten kommen früher in die Wiederholung.'),
      abgeschlossen.length
        ? [h('label', { for: 'training-phase', class: 'label' }, 'Auswahl'), phasenAuswahl,
           h('button', { type: 'button', class: 'knopf knopf-sekundaer knopf-gross', onClick: () => starten('training') }, icon('mischen'), '10 gemischte Übungen')]
        : h('p', { class: 'leer-hinweis' }, 'Schliesse zuerst eine Lektion ab.'),
    ),
  ));

  function starten(modus: 'leitner' | 'training') {
    let elemente: SitzungsElement[];
    if (modus === 'leitner') {
      elemente = sitzungsAuswahl(f, faellig, MAX_PRO_SITZUNG).map((s) => {
        const u = uebung(s)!;
        return { schritt: u.schritt, schluessel: s, herkunft: u.lektion.titel, schwer: (f.leitner[s]?.box ?? 1) >= SCHWER_AB_BOX };
      });
    } else {
      const phase = phasenAuswahl.value;
      const ids = abgeschlossen.filter((id) => !phase || id.startsWith(`p${phase}-`));
      elemente = mischen(uebungenVon(ids)).slice(0, 10)
        .map((u) => ({ schritt: u.schritt, schluessel: u.schluessel, herkunft: u.lektion.titel }));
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
