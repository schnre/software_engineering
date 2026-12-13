// Theorieteil einer Lektion: kurzer Advance Organizer vor der ersten Übung.
// Erscheint als ganze Seite nach "Lektion starten", jederzeit unter #/lektion/<id>/theorie und während
// Sitzungen als Dialog über das Buch-Symbol. Die Theorie ist kein Schritt: Leitner-Schlüssel bleiben stabil.
import { eintrag, spickzettel } from '../engine/content';
import { codeAnzeige, tabellenAnzeige } from '../exercises/bausteine';
import type { Lektion, Theorie } from '../types';
import { h } from './dom';
import { icon } from './icons';
import { inline, md } from './markdown';

/** Die Blöcke der Theorie: Warum, Kernidee (mit Code/Tabelle), Merksatz, Spickzettel-Links. */
export function theorieInhalt(t: Theorie, linksInNeuemTab = false): HTMLElement {
  const zettel = (t.spickzettel ?? []).map((id) => spickzettel(id)).filter((z) => z !== undefined);
  return h('div', { class: 'theorie' },
    h('section', { class: 'theorie-warum' },
      h('h3', { class: 'theorie-ueberschrift' }, icon('lampe'), 'Warum gibt es das?'),
      h('div', { class: 'text', html: md(t.warum) })),
    h('section', { class: 'theorie-kern' },
      h('h3', { class: 'theorie-ueberschrift' }, icon('ziel'), 'Die Kernidee'),
      h('div', { class: 'text', html: md(t.kern) }),
      t.code ? codeAnzeige(t.code) : null,
      t.tabelle ? tabellenAnzeige(t.tabelle) : null),
    h('aside', { class: 'theorie-merksatz', 'aria-label': 'Merksatz' },
      h('span', { class: 'theorie-merksatz-titel' }, 'Merksatz'),
      h('p', { html: inline(t.merksatz) })),
    zettel.length
      ? h('nav', { class: 'theorie-spickzettel', 'aria-label': 'Passende Spickzettel' },
        h('span', { class: 'hinweis-klein' }, 'Zum Nachschlagen:'),
        zettel.map((z) => h('a', {
          class: 'spick-link', href: `#/spickzettel/${z.id}`,
          target: linksInNeuemTab ? '_blank' : undefined, rel: linksInNeuemTab ? 'noopener' : undefined,
        }, icon('spickzettel'), z.titel)))
      : null,
  );
}

/**
 * Frage für die Vorab-Frage (Pretesting, ADR 0012): die erste Übung, deren Fragetext allein verständlich ist.
 * Das sind Auswahl- und Erklären-Übungen ohne Code und Terminal. Bei Lückentext, Reihenfolge, Zuordnen und
 * Code-Übungen ergibt der Fragetext ohne den Rest der Übung keinen Sinn.
 */
export function vorabFrage(l: Lektion): string | undefined {
  for (const s of l.schritte) {
    if (s.typ !== 'multiple-choice' && s.typ !== 'erklaeren') continue;
    if (s.code || ('terminal' in s && s.terminal)) continue;
    return s.frage;
  }
  return undefined;
}

/** Kasten „Denk kurz darüber nach“: nur die Frage, ohne Optionen und ohne Bewertung. */
function vorabKasten(frage: string): HTMLElement {
  return h('aside', { class: 'vorab-frage', 'aria-labelledby': 'vorab-titel' },
    h('p', { class: 'vorab-titel', id: 'vorab-titel' }, icon('lampe'), 'Denk kurz darüber nach'),
    h('div', { class: 'vorab-text', html: md(frage) }),
    h('p', { class: 'hinweis-klein vorab-hinweis' }, 'Die Antwort findest du gleich in der Theorie und in den Übungen.'));
}

/** Ganzseitige Theorie-Karte vor den Übungen, optional mit Vorab-Frage ganz oben. */
export function theorieSeite(t: Theorie, titel: string, farbe: number | undefined, weiter: () => void, frage?: string): HTMLElement {
  const knopf = h('button', { type: 'button', class: 'knopf knopf-primaer knopf-gross', onClick: weiter },
    'Verstanden – zu den Übungen', icon('pfeilRechts'));
  const seite = h('div', { class: 'ansicht theorie-seite', style: farbe !== undefined ? `--hue:${farbe}` : undefined },
    frage ? vorabKasten(frage) : null,
    h('section', { class: 'karte theorie-karte' },
      h('p', { class: 'ueberzeile' }, 'Theorie · vor den Übungen'),
      h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('buch')), h('h1', {}, titel)),
      theorieInhalt(t)),
    h('div', { class: 'start-leiste' }, knopf));
  queueMicrotask(() => knopf.focus({ preventScroll: true }));
  return seite;
}

/** Öffnet die Theorie als modalen Dialog. Schliesst per Knopf, Escape, Klick auf den Hintergrund und bei hashchange. */
export function theorieDialogOeffnen(t: Theorie, titel: string, farbe?: number): HTMLDialogElement {
  const vorher = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const schliessenKnopf = h('button', { type: 'button', class: 'knopf-icon', 'aria-label': 'Theorie schliessen' }, icon('kreuz'));
  const dialog = h('dialog', { class: 'theorie-dialog', 'aria-label': `Theorie: ${titel}`, style: farbe !== undefined ? `--hue:${farbe}` : undefined },
    h('div', { class: 'theorie-dialog-innen' },
      h('header', { class: 'theorie-dialog-kopf' },
        h('div', {}, h('p', { class: 'ueberzeile' }, 'Theorie'), h('h2', {}, titel)),
        schliessenKnopf),
      // Während einer Sitzung öffnen Spickzettel-Links einen neuen Tab, damit der Fortschritt nicht verloren geht.
      theorieInhalt(t, true)));

  const schliessen = () => {
    window.removeEventListener('hashchange', schliessen);
    if (dialog.open) {
      if (typeof dialog.close === 'function') dialog.close();
      else dialog.removeAttribute('open');
    }
    dialog.remove();
    // Fokus zurück auf den auslösenden Knopf, damit man mit der Tastatur dort weitermacht.
    if (vorher?.isConnected) vorher.focus({ preventScroll: true });
  };
  schliessenKnopf.addEventListener('click', schliessen);
  dialog.addEventListener('close', schliessen);
  // Klick auf den Hintergrund: Das Ziel ist dann das <dialog> selbst, nicht sein Inhalt.
  dialog.addEventListener('click', (e) => { if (e.target === dialog) schliessen(); });
  // Links zu Spickzetteln ändern den Hash: Dialog muss dann weg.
  window.addEventListener('hashchange', schliessen);

  document.body.append(dialog);
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  schliessenKnopf.focus();
  return dialog;
}

/** Öffner für den Theorie-Dialog einer Lektion, oder undefined, wenn sie keine Theorie hat. */
export function theorieOeffner(lektionId: string): (() => void) | undefined {
  const e = eintrag(lektionId);
  const t = e?.lektion.theorie;
  if (!e || !t) return undefined;
  return () => theorieDialogOeffnen(t, e.lektion.titel, e.phase.farbe);
}
