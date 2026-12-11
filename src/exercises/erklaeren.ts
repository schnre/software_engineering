// Selbsterklärung (ADR 0011): eigene Antwort schreiben, mit der Musterantwort vergleichen,
// getroffene Kernpunkte selbst abhaken. Richtig ist die Übung, wenn alle Kernpunkte abgehakt sind.
// Die eingegebene Antwort wird nirgends gespeichert.
import type { Erklaeren } from '../types';
import { h } from '../ui/dom';
import { inline, md } from '../ui/markdown';
import { codeAnzeige, frageAnzeige, terminalAnzeige } from './bausteine';
import type { Renderer } from './typen';

/** Ab so vielen Zeichen (ohne Leerraum am Rand) lässt sich die Antwort vergleichen. */
export const MIN_ZEICHEN = 15;

/** Auswertung unabhängig vom DOM: richtig, wenn jeder Kernpunkt abgehakt ist. */
export function erklaerenKorrekt(anzahl: number, abgehakt: Iterable<number>): boolean {
  const menge = new Set(abgehakt);
  for (let i = 0; i < anzahl; i++) if (!menge.has(i)) return false;
  return true;
}

type Phase = 'schreiben' | 'vergleichen' | 'weissNicht' | 'geprueft';

let zaehler = 0;

export const erklaeren: Renderer<Erklaeren> = (s, aenderung) => {
  const nr = ++zaehler;
  let phase: Phase = 'schreiben';
  let weissNicht = false;

  const feld = h('textarea', {
    id: `erklaeren-feld-${nr}`,
    class: 'suchfeld erklaeren-feld',
    rows: 4,
    placeholder: 'Erkläre in eigenen Worten …',
    autocomplete: 'off',
    'aria-describedby': `erklaeren-zaehler-${nr}`,
  });
  const zaehlerAnzeige = h('p', { id: `erklaeren-zaehler-${nr}`, class: 'erklaeren-zaehler hinweis-klein' });
  const vergleichKnopf = h('button', { type: 'button', class: 'knopf knopf-sekundaer erklaeren-vergleichen', disabled: true },
    'Mit Musterantwort vergleichen');
  const weissNichtKnopf = h('button', { type: 'button', class: 'knopf knopf-text erklaeren-weiss-nicht' }, 'Ich weiss es nicht');

  const haken = s.kernpunkte.map((_, i) => h('input', { type: 'checkbox', class: 'kernpunkt-haken', 'data-nr': i }));
  const punkte = s.kernpunkte.map((k, i) =>
    h('label', { class: 'kernpunkt' },
      haken[i],
      h('span', { class: 'kernpunkt-text', html: inline(k) }),
      h('span', { class: 'kernpunkt-status' })));
  for (const hk of haken) hk.addEventListener('change', aenderung);

  const musterTitel = h('h3', { class: 'erklaeren-muster-titel', tabindex: -1 }, 'Musterantwort');
  const ehrlich = h('p', { class: 'erklaeren-ehrlich', hidden: true },
    'Gut, dass du es ehrlich markierst. Lies die Musterantwort in Ruhe – die Übung kommt in der Wiederholung wieder.');
  const legende = h('legend', { class: 'kernpunkte-legende' }, 'Was davon steckt in deiner Antwort?');
  const anleitung = h('p', { class: 'hinweis-klein' }, 'Hake nur ab, was wirklich in deiner Antwort steht. Dann „Prüfen“.');
  const liste = h('fieldset', { class: 'kernpunkte' }, legende, punkte);
  const vergleich = h('section', { class: 'erklaeren-vergleich', hidden: true, 'aria-label': 'Vergleich mit der Musterantwort' },
    ehrlich,
    h('div', { class: 'erklaeren-muster' }, musterTitel, h('div', { class: 'text', html: md(s.musterantwort) })),
    liste,
    anleitung,
  );

  function laenge() {
    return feld.value.trim().length;
  }

  function zaehlerSetzen() {
    const n = laenge();
    zaehlerAnzeige.textContent = n < MIN_ZEICHEN
      ? `${n} Zeichen – noch ${MIN_ZEICHEN - n} bis zum Vergleich`
      : `${n} Zeichen`;
  }

  function hoeheAnpassen() {
    feld.style.height = 'auto';
    if (feld.scrollHeight) feld.style.height = `${feld.scrollHeight + 4}px`;
  }

  feld.addEventListener('input', () => {
    zaehlerSetzen();
    hoeheAnpassen();
    vergleichKnopf.disabled = laenge() < MIN_ZEICHEN;
  });
  // Die Sitzung löst bei Enter global „Prüfen“ aus. Im Textfeld soll Enter einen Zeilenumbruch
  // machen: Das Ereignis wird hier abgefangen, bevor es beim document ankommt.
  feld.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !feld.readOnly) e.stopPropagation();
  });

  function aufdecken(ohneAntwort: boolean) {
    if (phase !== 'schreiben') return;
    weissNicht = ohneAntwort;
    phase = ohneAntwort ? 'weissNicht' : 'vergleichen';
    feld.readOnly = true;
    vergleichKnopf.hidden = true;
    weissNichtKnopf.hidden = true;
    vergleich.hidden = false;
    if (ohneAntwort) {
      ehrlich.hidden = false;
      legende.textContent = 'Darauf kommt es an';
      anleitung.textContent = 'Weiter mit „Prüfen“.';
      for (const hk of haken) hk.disabled = true;
      liste.classList.add('nur-lesen'); // keine leeren Checkboxen, nur die Liste
      if (!feld.value.trim()) feld.hidden = beschriftung.hidden = true;
      zaehlerAnzeige.hidden = true;
    }
    aenderung();
    musterTitel.focus();
  }

  vergleichKnopf.addEventListener('click', () => {
    if (laenge() >= MIN_ZEICHEN) aufdecken(false);
  });
  weissNichtKnopf.addEventListener('click', () => aufdecken(true));

  const beschriftung = h('label', { class: 'erklaeren-label', for: feld.id }, 'Deine Erklärung');
  zaehlerSetzen();
  const element = h('div', { class: 'uebung erklaeren-uebung' },
    frageAnzeige(s.frage),
    s.code ? codeAnzeige(s.code) : null,
    s.terminal ? terminalAnzeige(s.terminal) : null,
    beschriftung,
    feld,
    zaehlerAnzeige,
    h('div', { class: 'erklaeren-aktionen' }, vergleichKnopf, weissNichtKnopf),
    vergleich,
  );

  return {
    element,
    interaktiv: true,
    bereit: () => phase === 'vergleichen' || phase === 'weissNicht',
    pruefen: () => {
      phase = 'geprueft';
      const abgehakt = haken.flatMap((hk, i) => (hk.checked ? [i] : []));
      const korrekt = !weissNicht && erklaerenKorrekt(s.kernpunkte.length, abgehakt);
      const fehlend: string[] = [];
      haken.forEach((hk, i) => {
        hk.disabled = true;
        if (weissNicht) return; // nichts geschrieben, also auch nichts als „fehlt“ markieren
        const status = punkte[i].querySelector('.kernpunkt-status')!;
        if (hk.checked) {
          punkte[i].classList.add('ist-richtig');
          status.textContent = '✓ getroffen';
        } else {
          punkte[i].classList.add('ist-falsch');
          status.textContent = '✗ fehlt';
          fehlend.push(s.kernpunkte[i]);
        }
      });
      let loesung: string | undefined;
      if (weissNicht) {
        loesung = '<p>eine Antwort mit den Kernpunkten oben. Gut, dass du ehrlich warst – beim nächsten Mal formulierst du sie selbst.</p>';
      } else if (!korrekt) {
        loesung = `<p>eine Antwort mit allen Kernpunkten. In deiner Antwort fehlte:</p><ul>${
          fehlend.map((k) => `<li>${inline(k)}</li>`).join('')}</ul>`;
      }
      return { korrekt, loesung };
    },
  };
};
