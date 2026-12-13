// Modul-Check (#/modulcheck/<modul-id>) und „Gezielt üben“ (#/ueben/<lektions-id>), ADR 0012.
import { curriculum, eintrag, uebung, uebungenVon } from '../engine/content';
import { neueAbzeichen } from '../progress/abzeichen';
import { modulCheckAbschliessen, wiederholungAbschliessen, type ModulCheckErgebnis } from '../progress/aktionen';
import { heute } from '../progress/datum';
import { GEFESTIGT_AB, gezieltAuswahl, modulCheckAuswahl, MODUL_CHECK_MAX } from '../progress/modulcheck';
import { XP_MODUL_GEFESTIGT } from '../progress/xp';
import type { Modul, Phase } from '../types';
import { aendern, aktuelleAbzeichen, aktuelleStatus, zustand } from './app';
import { h, leeren } from './dom';
import { ergebnisAnsicht } from './ergebnis';
import { icon } from './icons';
import { sitzungAnsicht, type SitzungsElement } from './sitzung';
import { theorieOeffner } from './theorie';

const prozent = (x: number) => `${Math.round(x * 100)} %`;

export function modulSuchen(id: string): { modul: Modul; phase: Phase } | undefined {
  for (const phase of curriculum.phasen) {
    const modul = phase.module.find((m) => m.id === id);
    if (modul) return { modul, phase };
  }
  return undefined;
}

/** Lektionen des Moduls, für die es Inhalte gibt (ohne geplante). */
export function modulLektionen(m: Modul): string[] {
  return m.lektionen.filter((id) => eintrag(id));
}

/** Der Modul-Check ist verfügbar, sobald alle vorhandenen Lektionen des Moduls abgeschlossen sind. */
export function modulCheckVerfuegbar(m: Modul): boolean {
  const ids = modulLektionen(m);
  const f = zustand();
  return ids.length > 0 && ids.every((id) => f.lektionen[id]);
}

function titelVon(lektionId: string): string {
  return eintrag(lektionId)?.lektion.titel ?? lektionId;
}

/** „Theorie lesen“ und „Gezielt üben“ für eine Lektion. */
export function lueckenAktionen(lektionId: string): HTMLElement {
  const mitTheorie = !!eintrag(lektionId)?.lektion.theorie;
  return h('div', { class: 'luecke-aktionen' },
    mitTheorie ? h('a', { class: 'knopf knopf-sekundaer knopf-klein', href: `#/lektion/${lektionId}/theorie` }, icon('buch'), 'Theorie lesen') : null,
    h('a', { class: 'knopf knopf-sekundaer knopf-klein', href: `#/ueben/${lektionId}` }, icon('ziel'), 'Gezielt üben'));
}

/** Ergebnis pro Lektion als kleine Balken; unter GEFESTIGT_AB mit Hilfen. */
function lektionsBalken(e: ModulCheckErgebnis): HTMLElement {
  return h('section', { class: 'karte check-lektionen' },
    h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('liste')), h('h2', {}, 'Ergebnis pro Lektion')),
    h('ul', { class: 'check-liste' }, e.proLektion.map((l) => {
      const anteil = l.richtig / l.gesamt;
      const schwach = anteil < GEFESTIGT_AB;
      const titel = titelVon(l.lektionId);
      return h('li', { class: `check-zeile${schwach ? ' schwach' : ''}` },
        h('div', { class: 'check-kopf' },
          h('span', { class: 'check-titel' }, titel),
          h('span', { class: 'check-wert' }, `${l.richtig}/${l.gesamt} · ${prozent(anteil)}`)),
        h('div', { class: 'balken check-balken', role: 'progressbar', 'aria-label': `${titel}: ${l.richtig} von ${l.gesamt} richtig`, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': Math.round(anteil * 100) },
          h('span', { style: `width:${Math.max(anteil * 100, 2)}%` })),
        schwach ? lueckenAktionen(l.lektionId) : null);
    })));
}

export function modulCheckAnsicht(modulId: string, ziel: HTMLElement): void {
  const gefunden = modulSuchen(modulId);
  if (!gefunden) {
    ziel.append(h('div', { class: 'ansicht' }, h('h1', {}, 'Modul nicht gefunden'), h('a', { class: 'knopf knopf-primaer', href: '#/' }, 'Zum Lernpfad')));
    return;
  }
  const { modul, phase } = gefunden;
  const ids = modulLektionen(modul);
  const stil = `--hue:${phase.farbe ?? 245}`;
  const zurueck = h('a', { class: 'zurueck', href: '#/' }, icon('pfeilLinks'), 'Lernpfad');

  if (!modulCheckVerfuegbar(modul)) {
    const offen = ids.filter((id) => !zustand().lektionen[id]).length;
    ziel.append(h('div', { class: 'ansicht', style: stil }, zurueck,
      h('section', { class: 'karte' },
        h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('schloss')), h('h1', { style: 'margin:0' }, 'Modul-Check noch nicht bereit')),
        h('p', {}, `Der Modul-Check erscheint, sobald du alle Lektionen von ${modul.id} ${modul.titel} abgeschlossen hast. Es ${offen === 1 ? 'fehlt noch 1 Lektion' : `fehlen noch ${offen} Lektionen`}.`),
        h('a', { class: 'knopf knopf-primaer', href: '#/' }, 'Zum Lernpfad'))));
    return;
  }

  const bisher = zustand().modulChecks[modul.id];
  const kandidaten = uebungenVon(ids).map((u) => ({ schluessel: u.schluessel, typ: u.schritt.typ }));
  const anzahl = Math.min(MODUL_CHECK_MAX, kandidaten.length);
  const start = h('button', { type: 'button', class: 'knopf knopf-primaer knopf-gross', onClick: () => starten() },
    bisher ? 'Check nochmals machen' : 'Check starten', icon('pfeilRechts'));
  ziel.append(h('div', { class: 'ansicht modulcheck-start', style: stil },
    zurueck,
    h('section', { class: 'lektion-hero', 'data-symbol': '🏆' },
      h('p', { class: 'phase-nr' }, `Phase ${phase.nummer} · Modul-Check`),
      h('h1', {}, `${modul.id} ${modul.titel}`),
      h('div', { class: 'chips' },
        h('span', { class: 'etikett' }, icon('ziel'), `${anzahl} Übungen`),
        h('span', { class: 'etikett' }, icon('liste'), `aus ${ids.length} ${ids.length === 1 ? 'Lektion' : 'Lektionen'}`),
        bisher ? h('span', { class: 'etikett' }, icon('pokal'), `Bestes: ${prozent(bisher.beste)}`) : null)),
    h('section', { class: 'karte' },
      h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('pokal')), h('h2', {}, 'Sitzt das ganze Modul?')),
      h('ul', { class: 'lernziele' },
        h('li', {}, 'Gemischte Übungen aus allen Lektionen, zuerst Erklären-Übungen und solche, die du zuletzt falsch oder geraten hattest.'),
        h('li', {}, 'Es ist eine Prüfung: Theorie gibt es erst im Ergebnis, und falsche Antworten kommen nicht nochmals.'),
        h('li', {}, `Ab ${prozent(GEFESTIGT_AB)} richtig gilt das Modul als gefestigt (einmalig +${XP_MODUL_GEFESTIGT} XP).`),
        h('li', {}, 'Alle Antworten fliessen wie sonst in deine Wiederholung.'))),
    h('div', { class: 'start-leiste' }, start)));
  start.focus();

  function starten() {
    const f = zustand();
    const elemente: SitzungsElement[] = modulCheckAuswahl(kandidaten, f.leitner).map((s) => {
      const u = uebung(s)!;
      // Bewusst ohne `theorie`: Während des Checks gibt es keinen Theorie-Dialog.
      return { schritt: u.schritt, schluessel: s, herkunft: u.lektion.titel };
    });
    if (!elemente.length) return;
    leeren(ziel);
    window.scrollTo({ top: 0 });
    ziel.append(sitzungAnsicht({
      titel: `Modul-Check ${modul.id}`,
      elemente,
      maxWiederholungen: 0,
      farbe: phase.farbe,
      abbrechen: () => { location.hash = '#/'; },
      abschluss: (antworten, buehne) => {
        const vorher = aktuelleAbzeichen();
        let ergebnis!: ModulCheckErgebnis;
        aendern((fs) => { ergebnis = modulCheckAbschliessen(fs, modul.id, ids, antworten, heute()); });
        const hinweis = ergebnis.gefestigt
          ? h('p', { class: 'banner banner-gefestigt' }, icon('pokal'),
              ergebnis.neuGefestigt ? `Modul gefestigt! +${XP_MODUL_GEFESTIGT} Bonus-XP` : 'Modul weiterhin gefestigt.')
          : h('p', { class: 'banner banner-warnung' }, icon('ziel'),
              `Noch nicht gefestigt: Ab ${prozent(GEFESTIGT_AB)} richtig ist es geschafft. Sieh dir die markierten Lektionen an.`);
        buehne.append(ergebnisAnsicht('Modul-Check abgeschlossen!', ergebnis, [
          { text: 'Zum Lernpfad', href: '#/', primaer: true },
          { text: 'Zu Wiederholen', href: '#/wiederholen' },
        ], [hinweis, lektionsBalken(ergebnis)], neueAbzeichen(vorher, aktuelleAbzeichen())));
        (buehne.querySelector('.knopf-primaer') as HTMLElement | null)?.focus();
      },
    }));
  }
}

/** „Gezielt üben“: Sitzung nur mit den Übungen einer Lektion, schwache zuerst. Zählt wie ein Mischtraining. */
export function gezieltUebenAnsicht(lektionId: string, ziel: HTMLElement): void {
  const e = eintrag(lektionId);
  if (!e || aktuelleStatus().get(lektionId) === 'gesperrt') {
    ziel.append(h('div', { class: 'ansicht' },
      h('h1', {}, e ? 'Lektion noch gesperrt' : 'Lektion nicht gefunden'),
      h('a', { class: 'knopf knopf-primaer', href: '#/wiederholen' }, 'Zu Wiederholen')));
    return;
  }
  const f = zustand();
  const schluessel = uebungenVon([lektionId]).map((u) => u.schluessel);
  const theorie = theorieOeffner(lektionId);
  const elemente: SitzungsElement[] = gezieltAuswahl(schluessel, f.leitner).map((s) => ({
    schritt: uebung(s)!.schritt, schluessel: s, theorie,
  }));
  if (!elemente.length) {
    ziel.append(h('div', { class: 'ansicht' }, h('h1', {}, 'Keine Übungen'), h('a', { class: 'knopf knopf-primaer', href: '#/wiederholen' }, 'Zu Wiederholen')));
    return;
  }
  ziel.append(sitzungAnsicht({
    titel: `Gezielt üben: ${e.lektion.titel}`,
    elemente,
    maxWiederholungen: 0,
    farbe: e.phase.farbe,
    abbrechen: () => { location.hash = '#/wiederholen'; },
    abschluss: (antworten, buehne) => {
      const vorher = aktuelleAbzeichen();
      let ergebnis!: ReturnType<typeof wiederholungAbschliessen>;
      aendern((fs) => { ergebnis = wiederholungAbschliessen(fs, antworten, heute(), 'training'); });
      buehne.append(ergebnisAnsicht('Gezielt geübt!', ergebnis, [
        { text: 'Zu Wiederholen', href: '#/wiederholen', primaer: true },
        { text: 'Zum Lernpfad', href: '#/' },
      ], [], neueAbzeichen(vorher, aktuelleAbzeichen())));
      (buehne.querySelector('.knopf-primaer') as HTMLElement | null)?.focus();
    },
  }));
}
