// Theorieteil einer Lektion: kurzer Advance Organizer vor der ersten Übung.
// Erscheint als ganze Seite nach "Lektion starten" und ist während der Sitzung als Dialog
// über das Buch-Symbol erreichbar. Die Theorie ist kein Schritt: Leitner-Schlüssel bleiben stabil.
import { spickzettel } from '../engine/content';
import { codeAnzeige, tabellenAnzeige } from '../exercises/bausteine';
import type { Theorie } from '../types';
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

/** Ganzseitige Theorie-Karte vor den Übungen. */
export function theorieSeite(t: Theorie, titel: string, farbe: number | undefined, weiter: () => void): HTMLElement {
  const knopf = h('button', { type: 'button', class: 'knopf knopf-primaer knopf-gross', onClick: weiter },
    'Verstanden – zu den Übungen', icon('pfeilRechts'));
  const seite = h('div', { class: 'ansicht theorie-seite', style: farbe !== undefined ? `--hue:${farbe}` : undefined },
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
