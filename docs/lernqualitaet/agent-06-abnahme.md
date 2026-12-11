# Auftrag 6: Abnahme aus Sicht eines Lernenden

- Welle: 3 (Start, wenn alle anderen Aufträge auf `main` sind)
- Branch: `lernqualitaet/06-abnahme`
- Vorher lesen: [README.md](README.md) und alle anderen Aufträge in diesem Ordner, die ADRs 0010 bis 0013

## Warum

Regeln und Zahlen sagen, ob die Inhalte *formal* gut sind. Ob man mit der App **wirklich versteht**, zeigt sich erst, wenn man sie wie ein Lernender benutzt. Dieser Auftrag prüft das von aussen, behebt Kleinigkeiten und schreibt auf, was noch fehlt.

## Was zu tun ist

### 1. Rate-Test

Skript `scripts/ratetest.mjs` (`npm run ratetest`): spielt alle Auswahl-Übungen mit Rate-Strategien durch und gibt die Trefferquote aus:

- immer die längste Option,
- immer die Option mit den meisten Fachbegriffen in Backticks,
- bei `fest` immer die erste, sonst zufällig,
- Option, deren Wörter am stärksten mit der Frage überlappen,
- reiner Zufall (Erwartungswert).

**Ziel:** Keine Strategie liegt mehr als 10 Prozentpunkte über dem Zufall. Für jede Phase, die das verfehlt, die 10 auffälligsten Übungen auflisten.

### 2. Lernenden-Durchgang

Spiele als **Einsteiger** (C++-Grundkenntnisse, keine Embedded- oder Architektur-Erfahrung) pro Phase **zwei** Lektionen durch, eine leichte und eine schwere. Vorgehen pro Lektion:

1. Nur die Theorie lesen. Danach die Übungen **ohne** Zurückblättern beantworten.
2. Notieren für jede Übung: Liess sie sich aus der Theorie *ableiten*? Musste man raten? Erklärt das Feedback den Mechanismus, auch bei richtiger Antwort?
3. Die Erklären-Übung ehrlich beantworten und mit der Musterantwort vergleichen: Sind die Kernpunkte eindeutig wiedererkennbar?
4. Danach eine Wiederholung und einen Modul-Check durchspielen (Erkundungsmodus, Datum im Test verschieben oder Fortschritt per Import vorbereiten).

Gestützt mit Playwright (Chromium ist vorinstalliert): Screenshots der Theorie, einer Übung und des Ergebnisses je Lektion, Handy und Desktop, einmal im Dark Mode.

### 3. Stichprobe fachliche Richtigkeit

Pro Phase fünf zufällige geänderte Aussagen (aus den Diffs der Inhalts-PRs) gegen Primärquellen prüfen. Fehler direkt korrigieren.

### 4. Bericht `docs/lernqualitaet/abnahme.md`

- Rate-Test-Ergebnis pro Phase und Strategie.
- Lernenden-Durchgang: Tabelle Lektion · Theorie trägt die Übungen (ja/teilweise/nein) · Rate-Gefahr · Feedback-Qualität · Bemerkung.
- Gefundene Fehler: behoben (mit Commit) oder offen (mit Vorschlag).
- Die Liste aus „Fertig ist es, wenn“ im [README](README.md) abgehakt, mit Belegen.
- Empfehlungen für die nächste Runde (höchstens 10, priorisiert).

### 5. Kleine Korrekturen

Tippfehler, missverständliche Formulierungen, Tipps, die die Lösung verraten, fehlende Varianten in `loesungen`: direkt beheben. Grössere Umbauten nur in den Bericht.

## Abnahme

- `npm run ratetest` erfüllt das Ziel oder der Bericht begründet die Abweichung pro Phase.
- Bericht vollständig, Screenshots unter `docs/lernqualitaet/abnahme/` (nur PNG, je höchstens etwa 300 KB).
- Alle Prüfungen grün.
