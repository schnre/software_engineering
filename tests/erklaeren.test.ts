// @vitest-environment jsdom
// Übungstyp „Erklären“: Ablauf im Renderer und Zusammenspiel mit der Sitzung (Enter im Textfeld).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { uebungErzeugen } from '../src/exercises';
import { MIN_ZEICHEN, erklaerenKorrekt } from '../src/exercises/erklaeren';
import type { Erklaeren } from '../src/types';
import { sitzungAnsicht } from '../src/ui/sitzung';

const schritt: Erklaeren = {
  typ: 'erklaeren',
  id: 'test',
  frage: 'Warum ist `default` im `switch` gefährlich?',
  kernpunkte: ['Ohne `default` warnt `-Wswitch`', 'Ein `default` schaltet die Warnung ab', 'Neue Zustände landen still im `default`'],
  musterantwort: 'Mit `default` gilt jeder Wert als behandelt.',
  erklaerung: 'Vertiefung.',
};

function aufbauen(s: Erklaeren = schritt) {
  const aenderung = vi.fn();
  const inst = uebungErzeugen(s, aenderung);
  document.body.replaceChildren(inst.element);
  const el = inst.element;
  return {
    inst,
    aenderung,
    feld: el.querySelector<HTMLTextAreaElement>('.erklaeren-feld')!,
    vergleichen: el.querySelector<HTMLButtonElement>('.erklaeren-vergleichen')!,
    weissNicht: el.querySelector<HTMLButtonElement>('.erklaeren-weiss-nicht')!,
    vergleich: el.querySelector<HTMLElement>('.erklaeren-vergleich')!,
    haken: [...el.querySelectorAll<HTMLInputElement>('.kernpunkt-haken')],
  };
}

function tippen(feld: HTMLTextAreaElement, text: string) {
  feld.value = text;
  feld.dispatchEvent(new Event('input'));
}

beforeAll(() => {
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

describe('erklaerenKorrekt', () => {
  it('ist nur richtig, wenn jeder Kernpunkt abgehakt ist', () => {
    expect(erklaerenKorrekt(3, [0, 1, 2])).toBe(true);
    expect(erklaerenKorrekt(3, [2, 0, 1, 1])).toBe(true);
    expect(erklaerenKorrekt(3, [0, 2])).toBe(false);
    expect(erklaerenKorrekt(2, [])).toBe(false);
  });
});

describe('Renderer „Erklären“', () => {
  it('zeigt Textfeld, Zähler und beide Knöpfe; Musterantwort und Kernpunkte sind verborgen', () => {
    const { inst, feld, vergleich, haken } = aufbauen();
    expect(inst.interaktiv).toBe(true);
    expect(feld.rows).toBeGreaterThanOrEqual(4);
    expect(inst.element.querySelector(`label[for="${feld.id}"]`)).not.toBeNull();
    expect(inst.element.querySelector('.erklaeren-zaehler')!.textContent).toContain(`noch ${MIN_ZEICHEN}`);
    expect(vergleich.hidden).toBe(true);
    expect(haken).toHaveLength(3);
  });

  it(`aktiviert „Vergleichen“ erst ab ${MIN_ZEICHEN} Zeichen`, () => {
    const { feld, vergleichen, inst } = aufbauen();
    expect(vergleichen.disabled).toBe(true);
    tippen(feld, `   ${'x'.repeat(MIN_ZEICHEN - 1)}   `); // Leerraum am Rand zählt nicht
    expect(vergleichen.disabled).toBe(true);
    tippen(feld, 'x'.repeat(MIN_ZEICHEN));
    expect(vergleichen.disabled).toBe(false);
    expect(inst.element.querySelector('.erklaeren-zaehler')!.textContent).toBe(`${MIN_ZEICHEN} Zeichen`);
  });

  it('ist erst nach dem Vergleichen bereit; das Textfeld wird schreibgeschützt und bleibt sichtbar', () => {
    const { inst, feld, vergleichen, vergleich, aenderung } = aufbauen();
    tippen(feld, 'Weil der Compiler dann nicht mehr warnt.');
    expect(inst.bereit()).toBe(false);
    vergleichen.click();
    expect(inst.bereit()).toBe(true);
    expect(aenderung).toHaveBeenCalled();
    expect(feld.readOnly).toBe(true);
    expect(feld.hidden).toBe(false);
    expect(feld.value).toBe('Weil der Compiler dann nicht mehr warnt.');
    expect(vergleich.hidden).toBe(false);
    expect(vergleich.textContent).toContain('Mit default gilt jeder Wert als behandelt.');
    expect(document.activeElement).toBe(vergleich.querySelector('.erklaeren-muster-titel'));
  });

  it('ist richtig, wenn alle Kernpunkte abgehakt sind', () => {
    const { inst, feld, vergleichen, haken } = aufbauen();
    tippen(feld, 'Eine ausführliche eigene Erklärung.');
    vergleichen.click();
    haken.forEach((hk) => hk.click());
    const p = inst.pruefen();
    expect(p.korrekt).toBe(true);
    expect(p.loesung).toBeUndefined();
    expect(haken.every((hk) => hk.disabled)).toBe(true);
  });

  it('nennt die fehlenden Kernpunkte im Feedback und markiert sie', () => {
    const { inst, feld, vergleichen, haken } = aufbauen();
    tippen(feld, 'Eine ausführliche eigene Erklärung.');
    vergleichen.click();
    haken[0].click();
    haken[2].click();
    const p = inst.pruefen();
    expect(p.korrekt).toBe(false);
    expect(p.loesung).toContain('Ein <code>default</code> schaltet die Warnung ab');
    expect(p.loesung).not.toContain('Ohne <code>default</code>');
    const punkte = inst.element.querySelectorAll('.kernpunkt');
    expect(punkte[1].classList.contains('ist-falsch')).toBe(true);
    expect(punkte[1].textContent).toContain('fehlt');
    expect(punkte[0].classList.contains('ist-richtig')).toBe(true);
  });

  it('„Ich weiss es nicht“ zeigt sofort die Musterantwort und ergibt falsch, freundlich formuliert', () => {
    const { inst, feld, weissNicht, vergleichen, vergleich, haken } = aufbauen();
    expect(inst.bereit()).toBe(false);
    weissNicht.click();
    expect(vergleich.hidden).toBe(false);
    expect(weissNicht.hidden).toBe(true);
    expect(vergleichen.hidden).toBe(true);
    expect(feld.hidden).toBe(true); // nichts geschrieben, also kein leeres Feld zeigen
    expect(haken.every((hk) => hk.disabled)).toBe(true);
    expect(vergleich.textContent).toContain('Gut, dass du es ehrlich markierst');
    expect(inst.bereit()).toBe(true);
    const p = inst.pruefen();
    expect(p.korrekt).toBe(false);
    expect(p.loesung).toContain('Gut, dass du ehrlich warst');
    expect(inst.element.querySelectorAll('.kernpunkt.ist-falsch')).toHaveLength(0);
  });

  it('Enter im Textfeld erreicht das document nicht, ausser das Feld ist schreibgeschützt', () => {
    const { feld, vergleichen } = aufbauen();
    const amDokument = vi.fn();
    document.addEventListener('keydown', amDokument);
    try {
      feld.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      expect(amDokument).not.toHaveBeenCalled();
      tippen(feld, 'Eine ausführliche eigene Erklärung.');
      vergleichen.click();
      feld.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      expect(amDokument).toHaveBeenCalledTimes(1);
    } finally {
      document.removeEventListener('keydown', amDokument);
    }
  });
});

describe('„Erklären“ in einer Sitzung', () => {
  it('Enter im Textfeld prüft nicht; Prüfen erst nach dem Abhaken; falsch kommt nochmals', () => {
    const abschluss = vi.fn();
    const wurzel = sitzungAnsicht({
      titel: 'Test',
      elemente: [{ schritt, schluessel: 'p0-m0-l0#test' }],
      maxWiederholungen: 1,
      abschluss,
      abbrechen: () => {},
    });
    document.body.replaceChildren(wurzel);
    const haupt = wurzel.querySelector<HTMLButtonElement>('.sitzung-fuss .knopf-primaer')!;
    const feld = wurzel.querySelector<HTMLTextAreaElement>('.erklaeren-feld')!;
    expect(wurzel.querySelector('.schritt-typ')!.textContent).toContain('Erklären');
    expect(haupt.disabled).toBe(true);

    tippen(feld, 'Weil der Compiler dann schweigt.');
    feld.focus();
    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    feld.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(false); // Zeilenumbruch bleibt möglich
    expect(wurzel.querySelector<HTMLElement>('.feedback')!.hidden).toBe(true);

    wurzel.querySelector<HTMLButtonElement>('.erklaeren-vergleichen')!.click();
    expect(haupt.disabled).toBe(false); // auch ohne Haken: ehrliches „nichts getroffen“ ist möglich
    const haken = [...wurzel.querySelectorAll<HTMLInputElement>('.kernpunkt-haken')];
    haken[0].click();
    haupt.click();
    const feedback = wurzel.querySelector<HTMLElement>('.feedback')!;
    expect(feedback.classList.contains('feedback-falsch')).toBe(true);
    expect(feedback.textContent).toContain('In deiner Antwort fehlte');
    expect(feedback.textContent).toContain('Vertiefung.'); // erklaerung erscheint nach der Selbstbewertung
    expect(feedback.textContent).toContain('kommt am Ende nochmals');

    // Weiter: Die Übung kommt neu gerendert, mit leerem Feld
    haupt.click();
    const neu = wurzel.querySelector<HTMLTextAreaElement>('.erklaeren-feld')!;
    expect(neu).not.toBe(feld);
    expect(neu.value).toBe('');
  });
});
