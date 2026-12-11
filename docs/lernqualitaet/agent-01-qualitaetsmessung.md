# Auftrag 1: Qualitätsmessung und Validator-Regeln

- Welle: 1 (parallel zu Auftrag 2 und 3)
- Branch: `lernqualitaet/01-messung`
- ADR: 0013
- Vorher lesen: [README.md](README.md) dieses Ordners, `scripts/validate-content.mjs`, `schema/lesson.schema.json`

## Warum

Die Prüfungen in der App lassen sich heute durch Rate-Muster lösen (Befund B1, B2), und Begründungen für richtige Antworten fehlen (B3). Damit die Inhalts-Agents in Welle 2 gezielt verbessern können und nichts zurückfällt, braucht es eine **Messung** und **Regeln, die die CI erzwingt**. Die Regeln werden pro Phase scharf geschaltet, sobald eine Phase überarbeitet ist (Ratsche).

## Was zu tun ist

### 1. Mess-Skript `scripts/lernqualitaet.mjs`

`npm run lernqualitaet` (neuer Eintrag in `package.json`) gibt eine Übersicht aus:

- **pro Phase**: Anzahl Lektionen, Anteil mit Theorie, Anteil Übungen mit Tipp, Anzahl Verstösse pro Regel;
- **pro Lektion** mit Verstössen: Lektions-id und Liste der Verstösse mit Schrittnummer;
- **Summe** und am Ende die Rate-Quoten aus Abschnitt 3.

Optionen: `--phase 3` (nur eine Phase), `--json <datei>` (Bericht als JSON für Auftrag 6), `--strikt` (Exit-Code 1, wenn eine Phase aus der Strikt-Liste Verstösse hat).

Die Logik gehört in ein importierbares Modul (z. B. `scripts/lernqualitaet-regeln.mjs`), damit Validator und Tests sie nutzen.

### 2. Regeln

Gelten für Lektionen und, wo sinnvoll, für Spickzettel nicht. Jede Regel hat eine kurze Kennung für Bericht und Ausnahmen.

| Kennung | Regel | Begründung |
|---|---|---|
| `Q-LAENGE` | Bei Einfachauswahl: Die richtige Option ist nicht länger als das 1,4-fache der durchschnittlichen Länge der falschen Optionen (gemessen in Zeichen ohne Markdown-Zeichen) | Rate-Muster B1 |
| `Q-LAENGE-LEKTION` | In einer Lektion ist die richtige Option höchstens in der Hälfte der Auswahl-Übungen die längste | Rate-Muster B1 über die Lektion |
| `Q-FEST` | Haben in einer Lektion mindestens zwei Übungen `fest: true`, stehen die richtigen Optionen nicht alle an derselben Position. Phasenweit: höchstens 50 % der `fest`-Übungen haben `korrekt: 0` | Rate-Muster B2 |
| `Q-BEGRUENDUNG` | Die Begründung jeder richtigen Option hat mindestens 8 Wörter und ist nicht nur „Richtig.“ | B3: Erklärendes Feedback wirkt deutlich stärker als nur „richtig“ ([forschung.md](forschung.md)) |
| `Q-THEORIE` | Die Lektion hat `theorie` | B7 |
| `Q-TIPP` | Jede Übung vom Typ `code-lesen`, `fehler-finden`, `lueckentext` und `erklaeren` hat einen `hinweis` | B8 |
| `Q-ERKLAEREN` | Die Lektion hat mindestens eine Übung vom Typ `erklaeren` (kommt mit Auftrag 3; bis dahin wird die Regel übersprungen, wenn der Typ im Schema fehlt) | B4 |
| `Q-BAUSTEINE` | Lückentexte mit `auswahl` haben mindestens einen Baustein mehr als Lücken (Ablenker) | B4: nicht durch Ausschluss lösbar |

Schwellen und Strikt-Liste stehen in `scripts/lernqualitaet.json`:

```json
{
  "laengeFaktor": 1.4,
  "begruendungMinWoerter": 8,
  "strikt": [],
  "ausnahmen": [{ "lektion": "p1-m1-l1", "schritt": 3, "regel": "Q-FEST", "grund": "Zahlenwerte, natürliche Reihenfolge" }]
}
```

`ausnahmen` braucht immer einen `grund`. Der Bericht listet Ausnahmen separat, damit sie sichtbar bleiben.

Keine Regel zur Anzahl der Optionen: Drei plausible Optionen sind laut Forschung in den meisten Fällen optimal (Rodriguez, 2005, siehe [forschung.md](forschung.md)). Die Schwellenwerte oben sind eigene Faustregeln, das im ADR so benennen.

### 3. Rate-Quoten

Das Skript berechnet, wie viel Prozent der Auswahl-Übungen man mit reinen Rate-Strategien lösen würde:

- „immer die längste Option“,
- „bei `fest` immer A, sonst zufällig“ (Erwartungswert),
- „Zufall“ als Vergleich (Erwartungswert 1/Anzahl Optionen).

Ziel nach Welle 2: „längste Option“ höchstens 10 Prozentpunkte über „Zufall“.

### 4. Validator anbinden

- `scripts/validate-content.mjs` ruft die Regeln auf. Für Phasen in `strikt` sind Verstösse **Fehler**, sonst **eine** zusammenfassende Warnzeile pro Phase („Phase 3: 41 Qualitätshinweise, `npm run lernqualitaet -- --phase 3`“), damit die Ausgabe lesbar bleibt.
- Die Ausgabe am Ende ergänzen: `… (X mit Theorie), Qualität: N Phasen strikt`.

### 5. Tests

`tests/lernqualitaet.test.ts`: jede Regel mit einem minimalen Beispiel, das sie verletzt, und einem, das sie einhält; Ausnahmen; Strikt-Liste.

### 6. Doku

- README: Abschnitt „Qualitätsregeln“ mit Tabelle der Regeln und wie man eine Phase scharf schaltet.
- ADR 0013 „Messbare Qualitätsregeln für Übungen“: Kontext (Befund mit Zahlen), Entscheidung (Regeln, Ratsche pro Phase), Konsequenzen.

## Nicht tun

- Keine Inhalte ändern. Ausnahmen nur für Fälle, die du beim Testen der Regeln findest und die fachlich begründet sind.

## Abnahme

- `npm run lernqualitaet` läuft und zeigt für den heutigen Stand ungefähr die Zahlen aus dem Befund (Abweichung erklären).
- `npm run validate` bleibt grün, weil `strikt` leer ist.
- Tests decken jede Regel ab.
