// @vitest-environment jsdom
// End-to-End im simulierten DOM: App starten, erste Lektion vollständig durcharbeiten
// (die erste Übung absichtlich falsch), Ergebnis und gespeicherten Fortschritt prüfen.
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { lernpfad, schrittSchluessel } from '../src/engine/content';
import { korrekteIndizes } from '../src/exercises/auswahl';
import { heute, plusTage } from '../src/progress/datum';
import type { Schritt } from '../src/types';
import { inline } from '../src/ui/markdown';

const warten = () => new Promise((r) => setTimeout(r, 0));
const $ = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel);

function hauptKnopf() {
  return $<HTMLButtonElement>('.sitzung-fuss .knopf-primaer')!;
}

function beantworten(s: Schritt, richtig: boolean) {
  const el = $('.sitzung-buehne .uebung')!;
  switch (s.typ) {
    case 'multiple-choice':
    case 'code-lesen':
    case 'terminal-deuten': {
      const soll = korrekteIndizes(s.korrekt);
      const wahl = richtig ? soll : [s.optionen.findIndex((_, i) => !soll.includes(i))];
      for (const i of wahl) el.querySelector<HTMLElement>(`.option[data-original="${i}"]`)!.click();
      break;
    }
    case 'lueckentext':
      for (const l of s.luecken) {
        const wort = l.loesungen.find((x) => s.auswahl!.includes(x))!;
        [...el.querySelectorAll<HTMLButtonElement>('.chip')].find((c) => !c.disabled && c.textContent === wort)!.click();
      }
      break;
    case 'reihenfolge':
      for (const e of s.elemente) [...el.querySelectorAll<HTMLElement>('.reihen-pool .chip')].find((c) => c.innerHTML === inline(e))!.click();
      break;
    case 'zuordnen': {
      const spalten = el.querySelectorAll('.paar-spalte');
      s.paare.forEach((_, i) => {
        (spalten[0].children[i] as HTMLElement).click();
        spalten[1].querySelector<HTMLElement>(`[data-original="${i}"]`)!.click();
      });
      break;
    }
    case 'fehler-finden':
      el.querySelector<HTMLElement>(`.zeile-knopf[data-nr="${s.fehlerZeile}"]`)!.click();
      break;
    case 'erklaeren': {
      const feld = el.querySelector<HTMLTextAreaElement>('.erklaeren-feld')!;
      feld.value = s.musterantwort;
      feld.dispatchEvent(new Event('input'));
      el.querySelector<HTMLElement>('.erklaeren-vergleichen')!.click();
      // Richtig: alle Kernpunkte abhaken. Falsch: den ersten weglassen.
      el.querySelectorAll<HTMLInputElement>('.kernpunkt-haken').forEach((hk, i) => {
        if (richtig || i > 0) hk.click();
      });
      break;
    }
    case 'erklaerung':
      break;
  }
}

beforeAll(async () => {
  Element.prototype.scrollIntoView = vi.fn();
  HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  document.body.innerHTML = '<div id="app"></div>';
  localStorage.clear();
  location.hash = '#/';
  await import('../src/main');
});

describe('App', () => {
  it('zeigt den Lernpfad mit der ersten Lektion als aktuell', () => {
    expect(document.querySelectorAll('.phase').length).toBeGreaterThanOrEqual(5);
    const aktuell = $('.knoten.status-aktuell')!;
    expect(aktuell.getAttribute('href')).toBe(`#/lektion/${lernpfad[0].lektion.id}`);
    expect(document.querySelectorAll('a.knoten.status-gesperrt').length).toBe(0);
  });

  it('arbeitet eine Lektion durch und speichert den Fortschritt', async () => {
    const lektion = lernpfad[0].lektion;
    location.hash = `#/lektion/${lektion.id}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('.lektion-start h1')!.textContent).toBe(lektion.titel);
    $<HTMLButtonElement>('.lektion-start .knopf-primaer')!.click();
    // Hat die Lektion Theorie, kommt sie vor der ersten Übung.
    if (lektion.theorie) {
      expect($('.theorie-seite')).not.toBeNull();
      $<HTMLButtonElement>('.theorie-seite .knopf-primaer')!.click();
    }
    const schluessel = (i: number) => schrittSchluessel(lektion.id, lektion.schritte[i], i);

    // Schritte in Sitzungsreihenfolge: Die erste Übung wird absichtlich falsch beantwortet
    // und muss am Ende erneut erscheinen. Die zweite ist richtig, aber „eher geraten“.
    const uebungen = [...lektion.schritte.keys()].filter((i) => lektion.schritte[i].typ !== 'erklaerung');
    const [ersteUebung, zweiteUebung] = uebungen;
    expect(uebungen.length).toBeGreaterThanOrEqual(3);
    const reihenfolge = [...lektion.schritte.keys(), ersteUebung];
    reihenfolge.forEach((i, n) => {
      const s = lektion.schritte[i];
      const falsch = n === ersteUebung;
      if (s.typ !== 'erklaerung') {
        expect(hauptKnopf().disabled).toBe(true);
        beantworten(s, !falsch);
        expect(hauptKnopf().disabled).toBe(false);
        hauptKnopf().click();
        expect($('.feedback')!.classList.contains(falsch ? 'feedback-falsch' : 'feedback-richtig')).toBe(true);
        // Selbsteinschätzung nur nach einer richtigen Antwort im ersten Versuch, „Sicher gewusst“ ist vorausgewählt.
        const sicherheit = $('.feedback .sicherheit');
        // Bei „Erklären“ ist die Kernpunkt-Checkliste schon die Selbstbewertung: keine S/G-Frage (ADR 0012).
        expect(sicherheit !== null).toBe(!falsch && n < lektion.schritte.length && s.typ !== 'erklaeren');
        if (sicherheit) expect($('.sicherheit-knopf[aria-pressed="true"]')!.textContent).toContain('Sicher gewusst');
        if (i === zweiteUebung && n < lektion.schritte.length && sicherheit) {
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true }));
          expect($('.sicherheit-knopf[aria-pressed="true"]')!.textContent).toContain('Eher geraten');
        }
      }
      expect(hauptKnopf().textContent).toBe('Weiter');
      hauptKnopf().click();
    });

    // Praxis- und Laborkarte, dann Ergebnis
    expect($('.karte-praxis')).not.toBeNull();
    while (!$('.ergebnis')) $<HTMLButtonElement>('.abschluss .knopf-primaer')!.click();
    expect($('.ergebnis h1')!.textContent).toBe('Lektion abgeschlossen!');
    expect($('.ergebnis')!.textContent).toContain('+10');
    expect($('.ergebnis-einplanung')!.textContent).toBe('3 Übungen eingeplant, davon 2 bis morgen wieder fällig.');

    const gespeichert = JSON.parse(localStorage.getItem('engineering-academy:fortschritt:v1')!);
    expect(gespeichert.xp).toBe(10);
    expect(gespeichert.lektionen[lektion.id].durchgaenge).toBe(1);
    // Falsch → Box 1 heute, geraten → Box 1 morgen. Von den sicheren füllt nur die beste Übung
    // auf 3 Karten auf (ADR 0014), hier „Erklären“ → Box 2 in 3 Tagen.
    const erklaeren = uebungen.find((i) => lektion.schritte[i].typ === 'erklaeren')!;
    const tag = heute();
    expect(Object.keys(gespeichert.leitner).sort()).toEqual([ersteUebung, zweiteUebung, erklaeren].map(schluessel).sort());
    expect(gespeichert.leitner[schluessel(ersteUebung)]).toEqual({ box: 1, faellig: tag });
    expect(gespeichert.leitner[schluessel(zweiteUebung)]).toEqual({ box: 1, faellig: plusTage(tag, 1) });
    expect(gespeichert.leitner[schluessel(erklaeren)]).toEqual({ box: 2, faellig: plusTage(tag, 3) });
    expect(gespeichert.streak.aktuell).toBe(1);
  });

  it('schaltet danach die zweite Lektion frei und zeigt die fällige Wiederholung', async () => {
    location.hash = '#/';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('.knoten.status-aktuell')!.getAttribute('href')).toBe(`#/lektion/${lernpfad[1].lektion.id}`);
    expect($('.banner-wiederholen')!.textContent).toContain('1 Übung ist');
    expect($('.nav-badge')!.hidden).toBe(false);
  });

  it('wiederholt die fällige Übung und befördert sie in Box 2', async () => {
    location.hash = '#/wiederholen';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    $<HTMLButtonElement>('.ansicht .knopf-primaer')!.click();
    const lektion = lernpfad[0].lektion;
    const ersteUebung = lektion.schritte.findIndex((s) => s.typ !== 'erklaerung');
    beantworten(lektion.schritte[ersteUebung], true);
    hauptKnopf().click();
    hauptKnopf().click();
    expect($('.ergebnis h1')!.textContent).toBe('Wiederholung abgeschlossen!');
    const gespeichert = JSON.parse(localStorage.getItem('engineering-academy:fortschritt:v1')!);
    expect(gespeichert.leitner[schrittSchluessel(lektion.id, lektion.schritte[ersteUebung], ersteUebung)].box).toBe(2);
  });

  it('fragt Lückentexte ab Box 3 ohne Bausteine ab', async () => {
    const { aendern } = await import('../src/ui/app');
    const ref = lernpfad.flatMap(({ lektion }) => lektion.schritte.map((schritt, i) => ({ lektion, schritt, i })))
      .find((x) => x.schritt.typ === 'lueckentext' && !!x.schritt.auswahl?.length)!;
    const s = ref.schritt as Extract<Schritt, { typ: 'lueckentext' }>;
    const schluessel = `${ref.lektion.id}#${s.id ?? ref.i}`;
    aendern((f) => { f.leitner[schluessel] = { box: 3, faellig: heute() }; });

    location.hash = '#/wiederholen?lt';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('.ansicht .knopf-primaer')!.textContent).toContain('1 fällige Übung wiederholen');
    $<HTMLButtonElement>('.ansicht .knopf-primaer')!.click();

    const uebung = $('.sitzung-buehne .lueckentext-uebung')!;
    expect(uebung.querySelector('.wortbank')).toBeNull();
    expect($('.sitzung-buehne .schritt-typ')!.textContent).toContain('Ohne Bausteine');
    const felder = [...uebung.querySelectorAll<HTMLInputElement>('input.luecke-eingabe')];
    expect(felder).toHaveLength(s.luecken.length);
    expect(felder[0].getAttribute('autocapitalize')).toBe('off');
    expect(felder[0].getAttribute('spellcheck')).toBe('false');
    felder.forEach((feld, i) => {
      feld.value = s.luecken[i].loesungen[0];
      feld.dispatchEvent(new Event('input'));
    });
    hauptKnopf().click();
    expect($('.feedback')!.classList.contains('feedback-richtig')).toBe(true);
    // S/G lösen nicht aus, solange der Fokus in einem Eingabefeld liegt (z. B. Textfeld der „Erklären“-Übung).
    felder[0].focus();
    felder[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    expect($('.sicherheit-knopf[aria-pressed="true"]')!.textContent).toContain('Sicher gewusst');
    const textfeld = document.createElement('textarea');
    $('.feedback')!.append(textfeld);
    textfeld.focus();
    textfeld.dispatchEvent(new KeyboardEvent('keydown', { key: 'G', bubbles: true }));
    expect($('.sicherheit-knopf[aria-pressed="true"]')!.textContent).toContain('Sicher gewusst');
    textfeld.remove();
    hauptKnopf().click();
    expect($('.ergebnis h1')!.textContent).toBe('Wiederholung abgeschlossen!');
    const gespeichert = JSON.parse(localStorage.getItem('engineering-academy:fortschritt:v1')!);
    expect(gespeichert.leitner[schluessel].box).toBe(4);
  });

  it('plant Erklären-Übungen ein: richtig → Box 2, „Ich weiss es nicht“ → Box 1 heute', async () => {
    const { sitzungAnsicht } = await import('../src/ui/sitzung');
    const { antwortenEinplanen } = await import('../src/progress/aktionen');
    const { leererFortschritt } = await import('../src/progress/zustand');
    type E = Extract<Schritt, { typ: 'erklaeren' }>;
    const refs = lernpfad.flatMap(({ lektion }) => lektion.schritte.map((schritt, i) => ({ id: lektion.id, schritt, i })))
      .filter((x): x is { id: string; schritt: E; i: number } => x.schritt.typ === 'erklaeren').slice(0, 2);
    expect(refs).toHaveLength(2);
    const elemente = refs.map((r) => ({ schritt: r.schritt as Schritt, schluessel: `${r.id}#${r.schritt.id ?? r.i}` }));
    let antworten: import('../src/progress/aktionen').Antwort[] = [];
    const inhalt = $('#inhalt')!;
    inhalt.replaceChildren(sitzungAnsicht({
      titel: 'Test', elemente, maxWiederholungen: 0, abbrechen: () => {},
      abschluss: (a) => { antworten = a; },
    }));

    // 1. richtig beantwortet (alle Kernpunkte abgehakt): keine S/G-Frage, zählt als „sicher“ (ADR 0012).
    beantworten(refs[0].schritt, true);
    hauptKnopf().click();
    expect($('.feedback')!.classList.contains('feedback-richtig')).toBe(true);
    expect($('.feedback .sicherheit')).toBeNull();
    // Auch die Taste G ändert nichts mehr.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'g', bubbles: true }));
    hauptKnopf().click();

    // 2. „Ich weiss es nicht“ → falsch, keine Selbsteinschätzung
    $<HTMLButtonElement>('.erklaeren-weiss-nicht')!.click();
    hauptKnopf().click();
    expect($('.feedback')!.classList.contains('feedback-falsch')).toBe(true);
    expect($('.feedback .sicherheit')).toBeNull();
    hauptKnopf().click();

    expect(antworten).toEqual([
      { schluessel: elemente[0].schluessel, korrekt: true, sicher: true, typ: 'erklaeren' },
      { schluessel: elemente[1].schluessel, korrekt: false, sicher: false, typ: 'erklaeren' },
    ]);
    const f = leererFortschritt();
    antwortenEinplanen(f, antworten, '2026-05-01');
    expect(f.leitner[elemente[0].schluessel]).toEqual({ box: 2, faellig: '2026-05-04' });
    expect(f.leitner[elemente[1].schluessel]).toEqual({ box: 1, faellig: '2026-05-01' });
    inhalt.replaceChildren();
  });

  it('rendert Glossar und Profil', async () => {
    for (const route of ['glossar', 'profil']) {
      location.hash = `#/${route}`;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      await warten();
      expect($('#inhalt h1')!.textContent).toBe(route === 'glossar' ? 'Glossar' : 'Profil');
    }
    expect(document.querySelectorAll('.glossar dt').length).toBe(0); // Profil ist aktiv
  });

  it('zeigt die Theorie vor den Übungen und als Dialog in der Sitzung', async () => {
    const { aendern } = await import('../src/ui/app');
    const { eintrag, uebung } = await import('../src/engine/content');
    aendern((f) => { f.einstellungen.erkunden = true; });
    const l = eintrag('p10-m1-l1')!.lektion;
    expect(l.theorie).toBeDefined();
    // Die Theorie ist kein Schritt: Die Leitner-Schlüssel bleiben an der Schrittposition.
    expect(uebung(`${l.id}#0`)!.schritt).toBe(l.schritte[0]);

    location.hash = `#/lektion/${l.id}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('.lektion-start .chips')!.textContent).toContain('mit Theorie');
    $<HTMLButtonElement>('.lektion-start .knopf-primaer')!.click();

    const seite = $('.theorie-seite')!;
    // Vorab-Frage (Pretesting): nur die Frage, ohne Optionen
    const { vorabFrage } = await import('../src/ui/theorie');
    const vorab = seite.querySelector('.vorab-frage')!;
    expect(vorab.textContent).toContain('Denk kurz darüber nach');
    expect(vorabFrage(l)).toBe((l.schritte[0] as { frage: string }).frage);
    expect(vorab.textContent).toContain('Single Responsibility');
    expect(vorab.querySelector('.option')).toBeNull();
    expect(seite.textContent).toContain('Warum gibt es das?');
    expect(seite.textContent).toContain('Die Kernidee');
    expect(seite.querySelector('.theorie-merksatz')).not.toBeNull();
    expect(seite.querySelector('table')).not.toBeNull();
    expect(seite.querySelector('a.spick-link[href="#/spickzettel/prinzipien"]')).not.toBeNull();
    expect($('.sitzung')).toBeNull();

    seite.querySelector<HTMLButtonElement>('.knopf-primaer')!.click();
    expect($('.sitzung')).not.toBeNull();
    expect($('.sitzung-buehne .frage')!.textContent).toContain('Single Responsibility');

    $<HTMLButtonElement>('.knopf-theorie')!.click();
    const dialog = $<HTMLDialogElement>('dialog.theorie-dialog')!;
    expect(dialog.hasAttribute('open')).toBe(true);
    expect(dialog.textContent).toContain('Merksatz');
    expect(dialog.querySelector('.vorab-frage')).toBeNull();
    // Klick auf den Hintergrund schliesst den Dialog
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect($('dialog.theorie-dialog')).toBeNull();

    // hashchange schliesst ihn ebenfalls
    $<HTMLButtonElement>('.knopf-theorie')!.click();
    expect($('dialog.theorie-dialog')).not.toBeNull();
    location.hash = '#/spickzettel';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('dialog.theorie-dialog')).toBeNull();
  });

  it('zeigt Spickzettel als Raster und einzeln mit Sprung zum Eintrag', async () => {
    location.hash = '#/spickzettel';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('#inhalt h1')!.textContent).toBe('Spickzettel');
    expect(document.querySelectorAll('.spick-kachel').length).toBeGreaterThanOrEqual(2);
    expect($('.nav-link[data-route="spickzettel"]')!.getAttribute('aria-current')).toBe('page');

    location.hash = '#/spickzettel/architekturmuster/variant';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('#inhalt h1')!.textContent).toBe('Architektur- und Entwurfsmuster in C++');
    expect(document.querySelectorAll('.spick-entscheidung tbody tr').length).toBeGreaterThanOrEqual(12);
    const karte = $('#eintrag-singleton')!;
    expect(karte.querySelector('.spick-wann')).not.toBeNull();
    expect(karte.querySelector('.spick-nicht-wann')).not.toBeNull();
    expect(karte.textContent).toContain('Preis:');

    $<HTMLAnchorElement>('.spick-entscheidung a[data-eintrag="singleton"]')!.click();
    expect(karte.classList.contains('aufleuchten')).toBe(true);
    expect(location.hash).toBe('#/spickzettel/architekturmuster/singleton');

    const suche = $<HTMLInputElement>('.spickzettel .suchfeld')!;
    suche.value = 'PIMPL';
    suche.dispatchEvent(new Event('input'));
    expect($('#eintrag-pimpl')!.hidden).toBe(false);
    expect($('#eintrag-observer')!.hidden).toBe(true);
  });

  it('zeigt die Theorie jederzeit unter #/lektion/<id>/theorie', async () => {
    const { eintrag } = await import('../src/engine/content');
    const l = eintrag('p10-m1-l1')!.lektion;
    location.hash = `#/lektion/${l.id}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    const link = $<HTMLAnchorElement>('.nur-theorie a')!;
    expect(link.textContent).toBe('Nur Theorie lesen');
    expect(link.getAttribute('href')).toBe(`#/lektion/${l.id}/theorie`);

    location.hash = link.getAttribute('href')!;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect(document.title).toContain('Theorie');
    expect($('.theorie-karte h1')!.textContent).toBe(l.titel);
    expect($('.theorie-seite .theorie-merksatz')).not.toBeNull();
    expect($('.theorie-seite .vorab-frage')).toBeNull();
    expect($('.theorie-seite a.zurueck')!.getAttribute('href')).toBe(`#/lektion/${l.id}`);
    $<HTMLButtonElement>('.theorie-seite .start-leiste .knopf-primaer')!.click();
    expect($('.sitzung')).not.toBeNull();
    expect($('.theorie-seite')).toBeNull();

    // Falsche Antwort: „Theorie dazu nachlesen“ öffnet den Dialog dieser Lektion
    beantworten(l.schritte[0], false);
    hauptKnopf().click();
    expect($('.feedback')!.classList.contains('feedback-falsch')).toBe(true);
    $<HTMLButtonElement>('.feedback-theorie')!.focus();
    $<HTMLButtonElement>('.feedback-theorie')!.click();
    const dialog = $<HTMLDialogElement>('dialog.theorie-dialog')!;
    expect(dialog.getAttribute('aria-label')).toBe(`Theorie: ${l.titel}`);
    dialog.querySelector<HTMLButtonElement>('.theorie-dialog-kopf .knopf-icon')!.click();
    expect($('dialog.theorie-dialog')).toBeNull();
    expect(document.activeElement).toBe($('.feedback-theorie'));
    location.hash = '#/';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
  });

  it('zeigt den Modul-Check erst nach allen Lektionen eines Moduls und wertet pro Lektion aus', async () => {
    const { aendern, zustand } = await import('../src/ui/app');
    const { uebung } = await import('../src/engine/content');
    const { curriculum } = await import('../src/engine/content');
    const modul = curriculum.phasen[0].module[0];
    const [l1, l2, l3] = modul.lektionen;
    expect(zustand().lektionen[l1]).toBeDefined();
    // Erkundungsmodus aus: nur echte Abschlüsse zählen
    aendern((f) => { f.einstellungen.erkunden = false; delete f.lektionen[l3]; f.lektionen[l2] = { abgeschlossenAm: heute(), besteGenauigkeit: 1, durchgaenge: 1 }; });
    location.hash = '#/?a';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('.knoten-check')).toBeNull();
    location.hash = `#/modulcheck/${modul.id}`;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('#inhalt h1')!.textContent).toBe('Modul-Check noch nicht bereit');

    aendern((f) => { f.lektionen[l3] = { abgeschlossenAm: heute(), besteGenauigkeit: 1, durchgaenge: 1 }; });
    location.hash = '#/?b';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    const knoten = document.querySelectorAll<HTMLAnchorElement>('a.knoten-check');
    expect(knoten).toHaveLength(1);
    expect(knoten[0].getAttribute('href')).toBe(`#/modulcheck/${modul.id}`);
    expect(knoten[0].closest('.modul')!.querySelector('.modul-nr')!.textContent).toBe(modul.id);
    expect($('.modul-gefestigt')).toBeNull();

    location.hash = knoten[0].getAttribute('href')!;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    $<HTMLButtonElement>('.modulcheck-start .knopf-primaer')!.click();
    expect($('.knopf-theorie')).toBeNull(); // Prüfung: kein Theorie-Dialog

    // Die erste Übung, die sich absichtlich falsch beantworten lässt, falsch; alle anderen richtig.
    // (beantworten() kann nur Auswahl- und Erklären-Übungen falsch beantworten.)
    const falschMoeglich = new Set(['multiple-choice', 'code-lesen', 'terminal-deuten', 'erklaeren']);
    const gezeigt: string[] = [];
    let falschBeantwortet: string | undefined;
    while (!$('.ergebnis')) {
      const schluessel = $('.sitzung-buehne')!.dataset.schluessel!;
      gezeigt.push(schluessel);
      const schritt = uebung(schluessel)!.schritt;
      const falsch = !falschBeantwortet && falschMoeglich.has(schritt.typ);
      if (falsch) falschBeantwortet = schluessel;
      beantworten(schritt, !falsch);
      hauptKnopf().click();
      expect($('.feedback')!.classList.contains(falsch ? 'feedback-falsch' : 'feedback-richtig')).toBe(true);
      if (falsch) expect($('.feedback-theorie')).toBeNull();
      hauptKnopf().click();
    }
    expect(falschBeantwortet).toBeDefined();
    expect(gezeigt.length).toBeGreaterThanOrEqual(3);
    expect(gezeigt.length).toBeLessThanOrEqual(10);
    expect(new Set(gezeigt.map((s) => s.split('#')[0]))).toEqual(new Set([l1, l2, l3]));
    for (let i = 1; i < gezeigt.length; i++) expect(gezeigt[i].split('#')[0]).not.toBe(gezeigt[i - 1].split('#')[0]);

    expect($('.ergebnis h1')!.textContent).toBe('Modul-Check abgeschlossen!');
    const zeilen = document.querySelectorAll('.check-zeile');
    expect(zeilen).toHaveLength(3);
    // Erwartung aus den tatsächlich gezogenen Übungen: schwach ist eine Lektion unter 80 %.
    const lektionVon = (k: string) => k.split('#')[0];
    const falscheLektion = lektionVon(falschBeantwortet!);
    const n = gezeigt.filter((k) => lektionVon(k) === falscheLektion).length;
    const schwach = [...document.querySelectorAll('.check-zeile.schwach')];
    expect(schwach).toHaveLength((n - 1) / n < 0.8 ? 1 : 0);
    if (schwach.length) {
      expect(schwach[0].querySelector<HTMLAnchorElement>('a[href^="#/ueben/"]')!.getAttribute('href')).toBe(`#/ueben/${falscheLektion}`);
      expect(schwach[0].querySelector('[role="progressbar"]')).not.toBeNull();
    }
    const anteil = (gezeigt.length - 1) / gezeigt.length;
    expect(zustand().modulChecks[modul.id].beste).toBeCloseTo(anteil);
    expect(zustand().leitner[falschBeantwortet!]).toEqual({ box: 1, faellig: heute() });

    // Gefestigt (ab 80 %): Abzeichen im Lernpfad
    location.hash = '#/?c';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('.modul-gefestigt') !== null).toBe(anteil >= 0.8);
    expect($('a.knoten-check')!.classList.contains('gefestigt')).toBe(anteil >= 0.8);
  });

  it('zeigt die Lücken auf Wiederholen und übt eine Lektion gezielt', async () => {
    const { zustand } = await import('../src/ui/app');
    const { eintrag } = await import('../src/engine/content');
    const { lueckenListe } = await import('../src/progress/modulcheck');
    const erwartet = lueckenListe(zustand().leitner, heute());
    expect(erwartet.length).toBeGreaterThan(0);
    location.hash = '#/wiederholen?luecken';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    const eintraege = document.querySelectorAll('.luecken .luecke');
    expect(eintraege.length).toBe(Math.min(erwartet.length, 8));
    const erste = erwartet[0].lektionId;
    expect(eintraege[0].textContent).toContain(eintrag(erste)!.lektion.titel);
    expect(eintraege[0].textContent).toContain('in Box 1');
    const ueben = eintraege[0].querySelector<HTMLAnchorElement>('a[href^="#/ueben/"]')!;
    expect(ueben.textContent).toBe('Gezielt üben');

    location.hash = ueben.getAttribute('href')!;
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    const schluessel = $('.sitzung-buehne')!.dataset.schluessel!;
    expect(schluessel.startsWith(`${erste}#`)).toBe(true);
    expect(zustand().leitner[schluessel].box).toBe(1); // schwache zuerst
    const buch = $<HTMLButtonElement>('.knopf-theorie');
    expect(!!buch && !buch.hidden).toBe(!!eintrag(erste)!.lektion.theorie);
  });

  it('bietet bei grossem Stapel das Entlasten an und nimmt nur überzählige Karten heraus', async () => {
    const { aendern, zustand } = await import('../src/ui/app');
    const { uebungenVon } = await import('../src/engine/content');
    const vorher = structuredClone(zustand().leitner);
    const ids = lernpfad.slice(0, 4).map((e) => e.lektion.id);
    const alle = uebungenVon(ids);
    aendern((f) => {
      f.leitner = {};
      for (const u of alle) f.leitner[u.schluessel] = { box: 3, faellig: heute() };
      f.leitner[alle[0].schluessel].box = 1;
    });
    const zeigen = async (hash: string) => {
      location.hash = hash;
      window.dispatchEvent(new HashChangeEvent('hashchange'));
      await warten();
    };
    await zeigen('#/wiederholen?stapel');
    const knopf = $<HTMLButtonElement>('.wiederholen-entlasten button')!;
    expect(knopf.textContent).toBe('Stapel entlasten');

    const frage = vi.spyOn(window, 'confirm').mockReturnValue(false);
    knopf.click();
    expect(Object.keys(zustand().leitner)).toHaveLength(alle.length);
    frage.mockReturnValue(true);
    knopf.click();
    frage.mockRestore();

    const rest = Object.keys(zustand().leitner);
    for (const id of ids) expect(rest.filter((s) => s.startsWith(`${id}#`))).toHaveLength(3);
    expect(zustand().leitner[alle[0].schluessel].box).toBe(1);
    expect($('.wiederholen-entlasten')).toBeNull();
    aendern((f) => { f.leitner = vorher; });
  });

  it('zeigt einen positiven Leer-Zustand ohne Lücken', async () => {
    const { aendern } = await import('../src/ui/app');
    aendern((f) => { for (const k of Object.values(f.leitner)) if (k.box === 1) k.box = 2; });
    location.hash = '#/wiederholen?leer';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await warten();
    expect($('.luecken .luecke')).toBeNull();
    expect($('.luecken-leer')!.textContent).toContain('Keine Lücken');
  });
});
