// Spickzettel: Nachschlagekarten, z. B. welches Architekturmuster man wann einsetzt.
// #/spickzettel                    Übersicht als Kachel-Raster
// #/spickzettel/<id>[/<eintrag>]   ein Spickzettel, optional direkt bei einem Eintrag
import { curriculum, eintrag as lektionsEintrag, spickzettel, spickzettelListe } from '../engine/content';
import { codeAnzeige } from '../exercises/bausteine';
import type { Spickzettel, SpickzettelEintrag } from '../types';
import { h } from './dom';
import { icon } from './icons';
import { inline, md } from './markdown';

const farbeVonPhase = (nr?: number) => curriculum.phasen.find((p) => p.nummer === nr)?.farbe ?? 245;
const eintragAnker = (id: string) => `eintrag-${id}`;
const eintragHref = (z: Spickzettel, id: string) => `#/spickzettel/${z.id}/${id}`;

function phasenText(phasen?: number[]): string | null {
  if (!phasen?.length) return null;
  const sortiert = [...phasen].sort((a, b) => a - b);
  const zusammenhaengend = sortiert.every((p, i) => i === 0 || p === sortiert[i - 1] + 1);
  if (sortiert.length === 1) return `Phase ${sortiert[0]}`;
  return zusammenhaengend ? `Phasen ${sortiert[0]}–${sortiert[sortiert.length - 1]}` : `Phasen ${sortiert.join(', ')}`;
}

/** Übersicht aller Spickzettel. */
export function spickzettelUebersicht(): HTMLElement {
  return h('div', { class: 'ansicht' },
    h('p', { class: 'ueberzeile' }, 'Nachschlagen'),
    h('h1', {}, 'Spickzettel'),
    h('p', { class: 'einleitung' }, 'Kompakte Karten zum Nachschlagen: welches Muster oder Prinzip wann passt, was es kostet und wo du es übst.'),
    spickzettelListe.length
      ? h('div', { class: 'spick-raster' }, spickzettelListe.map((z) =>
        h('a', { class: 'spick-kachel', href: `#/spickzettel/${z.id}`, style: `--hue:${farbeVonPhase(z.phasen?.[0])}` },
          h('span', { class: 'spick-kachel-symbol' }, icon('spickzettel')),
          h('span', { class: 'spick-kachel-titel' }, z.titel),
          z.untertitel ? h('span', { class: 'spick-kachel-text' }, z.untertitel) : null,
          h('span', { class: 'spick-kachel-meta' },
            h('span', { class: 'etikett' }, `${z.eintraege.length} Einträge`),
            phasenText(z.phasen) ? h('span', { class: 'etikett' }, phasenText(z.phasen)) : null))))
      : h('p', { class: 'leer-hinweis' }, 'Noch keine Spickzettel vorhanden.'),
  );
}

/** Ein einzelner Spickzettel. `ziel` ist der Inhaltsbereich, `anker` optional die id eines Eintrags. */
export function spickzettelAnsicht(id: string, anker: string | undefined, ziel: HTMLElement): void {
  const z = spickzettel(id);
  if (!z) {
    ziel.append(h('div', { class: 'ansicht' },
      h('a', { class: 'zurueck', href: '#/spickzettel' }, icon('pfeilLinks'), 'Spickzettel'),
      h('h1', {}, 'Spickzettel nicht gefunden'),
      h('a', { class: 'knopf knopf-primaer', href: '#/spickzettel' }, 'Alle Spickzettel')));
    return;
  }
  const nachId = new Map(z.eintraege.map((e) => [e.id, e]));

  const karten = new Map(z.eintraege.map((e) => [e.id, eintragKarte(z, e, nachId)]));
  const inhaltsChips = new Map(z.eintraege.map((e) =>
    [e.id, h('a', { class: 'spick-chip', href: eintragHref(z, e.id), 'data-eintrag': e.id }, e.name)]));

  const suche = h('input', {
    type: 'search', class: 'suchfeld', placeholder: `${z.eintraege.length} Einträge filtern …`,
    autocomplete: 'off', 'aria-label': 'Einträge filtern',
  });
  const zaehler = h('p', { class: 'hinweis-klein', role: 'status' });
  const leer = h('p', { class: 'leer-hinweis', hidden: true }, 'Kein Eintrag passt zum Filter.');

  function filtern() {
    const q = suche.value.trim().toLowerCase();
    let n = 0;
    for (const e of z!.eintraege) {
      const text = [e.name, e.kategorie, e.kurz, e.problem, ...(e.wann ?? []), ...(e.nichtWann ?? []), e.kosten].filter(Boolean).join(' ').toLowerCase();
      const sichtbar = !q || text.includes(q);
      karten.get(e.id)!.hidden = !sichtbar;
      inhaltsChips.get(e.id)!.hidden = !sichtbar;
      if (sichtbar) n++;
    }
    zaehler.textContent = q ? `${n} von ${z!.eintraege.length} Einträgen` : `${z!.eintraege.length} Einträge`;
    leer.hidden = n > 0;
  }
  suche.addEventListener('input', filtern);

  const ansicht = h('div', { class: 'ansicht spickzettel', style: `--hue:${farbeVonPhase(z.phasen?.[0])}` },
    h('a', { class: 'zurueck', href: '#/spickzettel' }, icon('pfeilLinks'), 'Spickzettel'),
    h('section', { class: 'lektion-hero spick-hero', 'data-symbol': '' },
      h('p', { class: 'phase-nr' }, ['Spickzettel', phasenText(z.phasen)].filter(Boolean).join(' · ')),
      h('h1', {}, z.titel),
      z.untertitel ? h('p', { class: 'spick-untertitel' }, z.untertitel) : null),
    h('section', { class: 'karte' }, h('div', { class: 'text', html: md(z.einleitung) })),
    z.entscheidung ? entscheidungsKarte(z) : null,
    h('nav', { class: 'spick-inhalt', 'aria-label': 'Inhalt' }, [...inhaltsChips.values()]),
    h('div', { class: 'such-rahmen' }, icon('suche'), suche),
    zaehler,
    leer,
    h('div', { class: 'spick-eintraege' }, [...karten.values()]),
  );

  // Interne Sprünge (Entscheidungstabelle, Inhalt, verwandte Einträge) ohne Neuaufbau der Seite:
  // Hash still ersetzen, zum Eintrag scrollen und ihn kurz aufleuchten lassen.
  ansicht.addEventListener('click', (ev) => {
    const a = (ev.target as Element).closest<HTMLAnchorElement>('a[data-eintrag]');
    if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button !== 0) return;
    const karte = karten.get(a.dataset.eintrag!);
    if (!karte) return;
    ev.preventDefault();
    if (karte.hidden) { suche.value = ''; filtern(); }
    history.replaceState(null, '', a.getAttribute('href')!);
    aufleuchten(karte);
  });

  filtern();
  ziel.append(ansicht);
  document.title = `${z.titel} · Spickzettel · Engineering Academy`;

  if (anker) {
    const karte = karten.get(anker);
    if (karte) requestAnimationFrame(() => aufleuchten(karte));
  }
}

function aufleuchten(karte: HTMLElement): void {
  karte.scrollIntoView({ behavior: matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  karte.classList.remove('aufleuchten');
  void karte.offsetWidth;
  karte.classList.add('aufleuchten');
  karte.focus({ preventScroll: true });
}

function entscheidungsKarte(z: Spickzettel): HTMLElement {
  const e = z.entscheidung!;
  return h('section', { class: 'karte spick-entscheidung' },
    h('div', { class: 'karten-kopf' }, h('span', { class: 'karten-symbol' }, icon('ziel')), h('h2', {}, 'Entscheidungshilfe')),
    h('div', { class: 'frage', html: md(e.frage) }),
    h('div', { class: 'tabelle-rahmen', tabindex: 0 },
      h('table', {},
        h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Wenn du …'), h('th', { scope: 'col' }, '→ dann'))),
        h('tbody', {}, e.zeilen.map((zeile) => h('tr', {},
          h('th', { scope: 'row', html: inline(zeile.wenn) }),
          h('td', {}, zeile.eintrag
            ? h('a', { href: eintragHref(z, zeile.eintrag), 'data-eintrag': zeile.eintrag, html: inline(zeile.dann) })
            : h('span', { html: inline(zeile.dann) }))))))));
}

function eintragKarte(z: Spickzettel, e: SpickzettelEintrag, nachId: Map<string, SpickzettelEintrag>): HTMLElement {
  const lektionen = (e.lektionen ?? []).map((id) => lektionsEintrag(id)).filter((x) => x !== undefined);
  const verwandt = (e.verwandt ?? []).map((id) => nachId.get(id)).filter((x) => x !== undefined);
  return h('article', { class: 'karte spick-eintrag', id: eintragAnker(e.id), tabindex: -1, 'aria-labelledby': `${eintragAnker(e.id)}-titel` },
    h('header', { class: 'spick-eintrag-kopf' },
      h('h2', { id: `${eintragAnker(e.id)}-titel` }, e.name),
      e.kategorie ? h('span', { class: 'etikett etikett-akzent' }, e.kategorie) : null),
    h('div', { class: 'text spick-kurz', html: md(e.kurz) }),
    e.problem ? h('div', { class: 'spick-problem' },
      h('span', { class: 'label' }, 'Löst das Problem'),
      h('div', { class: 'text', html: md(e.problem) })) : null,
    e.wann?.length || e.nichtWann?.length ? h('div', { class: 'spick-wann-raster' },
      e.wann?.length ? h('div', { class: 'spick-wann' },
        h('h3', {}, icon('haken'), 'Einsetzen, wenn …'),
        h('ul', {}, e.wann.map((w) => h('li', { html: inline(w) })))) : null,
      e.nichtWann?.length ? h('div', { class: 'spick-nicht-wann' },
        h('h3', {}, icon('kreuz'), 'Lieber nicht, wenn …'),
        h('ul', {}, e.nichtWann.map((w) => h('li', { html: inline(w) })))) : null) : null,
    e.code ? codeAnzeige(e.code) : null,
    e.kosten ? h('p', { class: 'spick-kosten' }, h('strong', {}, 'Preis: '), h('span', { html: inline(e.kosten) })) : null,
    verwandt.length ? h('div', { class: 'spick-verwandt' },
      h('span', { class: 'hinweis-klein' }, 'Verwandt:'),
      verwandt.map((v) => h('a', { class: 'spick-chip', href: eintragHref(z, v.id), 'data-eintrag': v.id }, v.name))) : null,
    lektionen.length ? h('div', { class: 'spick-lektionen' },
      h('span', { class: 'hinweis-klein' }, 'Üben in:'),
      h('ul', {}, lektionen.map((l) => h('li', {},
        h('a', { href: `#/lektion/${l.lektion.id}` }, icon('pfeilRechts'), `${l.modul.id} ${l.lektion.titel}`))))) : null,
  );
}
