# 0013 – Messbare Qualitätsregeln für Übungen

- Status: Angenommen
- Datum: 2026-12-11
- Ergänzt: [0005](0005-lerndidaktik.md), [0006](0006-ci-validierung-vor-deployment.md)

## Kontext

Die Messung über alle 168 Lektionen und 913 Übungen ([Prüfbericht](../lernqualitaet/README.md)) zeigt, dass sich die Prüfungen der App durch Rate-Muster lösen lassen:

- Bei 429 von 523 Einfachauswahl-Fragen ist die richtige Option eindeutig die längste (bei weiteren 21 gleich lang wie die längste). Im Median ist sie 2,3-mal so lang wie die falschen. Die Strategie „immer die längste Option“ löst 83,6 % der Fragen, Zufall nur 32,7 %.
- Bei fester Reihenfolge (`fest: true`) steht die richtige Option in 58 von 73 Fragen an erster Stelle.
- Bei 420 Fragen ist die Begründung der richtigen Option leer oder besteht aus ein, zwei Wörtern („Richtig.“); 494 richtige Optionen haben weniger als 8 Wörter Begründung.
- 3 von 168 Lektionen haben Theorie, 3 von 913 Übungen einen Tipp, alle 105 Lückentexte haben Bausteine.

Richtlinien für Auswahlfragen verlangen gleich lange Optionen; eine auffällig längere richtige Option macht Fragen nachweislich leichter (Haladyna, Downing & Rodriguez, 2002). Erklärendes Feedback wirkt deutlich stärker als nur „richtig/falsch“ (Van der Kleij et al., 2015). Quellen und Belastbarkeit: [forschung.md](../lernqualitaet/forschung.md).

Ohne Messung lässt sich weder gezielt verbessern noch verhindern, dass neue Inhalte die alten Muster wieder einführen.

## Entscheidung

### 1. Regeln mit Kennung

Acht Regeln, umgesetzt als reine Funktionen in `scripts/lernqualitaet-regeln.mjs`, die Mess-Skript, Validator und Tests gemeinsam nutzen:

| Kennung | Regel |
|---|---|
| `Q-LAENGE` | Einfachauswahl: richtige Option ≤ 1,4 × mittlere Länge der falschen (Zeichen ohne Markdown) |
| `Q-LAENGE-LEKTION` | Richtige Option höchstens in der Hälfte der Einfachauswahl-Übungen einer Lektion die eindeutig längste (ab zwei Übungen) |
| `Q-FEST` | Feste Übungen einer Lektion nicht alle mit derselben richtigen Position; phasenweit höchstens 50 % mit `korrekt: 0` |
| `Q-BEGRUENDUNG` | Begründung jeder richtigen Option ≥ 8 Wörter, nicht nur „Richtig.“ |
| `Q-THEORIE` | Lektion hat `theorie` |
| `Q-TIPP` | `code-lesen`, `fehler-finden`, `lueckentext`, `erklaeren` haben einen `hinweis` |
| `Q-ERKLAEREN` | mindestens eine `erklaeren`-Übung pro Lektion; übersprungen, solange das Schema den Typ nicht kennt |
| `Q-BAUSTEINE` | Lückentexte mit `auswahl` haben mindestens einen Ablenker |

**Die Schwellen (1,4-fach, 8 Wörter, 50 %, „Hälfte der Lektion“) sind eigene Faustregeln**, keine Werte aus der Forschung. Die Forschung sagt, *dass* längere richtige Optionen und fehlendes Feedback schaden, nicht *ab welchem Wert*. Die Schwellen stehen deshalb in `scripts/lernqualitaet.json` und können angepasst werden, wenn sie sich in der Überarbeitung als zu streng oder zu locker erweisen.

Bewusst **keine Regel zur Anzahl der Optionen**: Drei plausible Optionen sind in den meisten Fällen optimal (Rodriguez, 2005). Wichtiger als die Anzahl ist, dass jeder Ablenker plausibel ist, und das kann ein Skript nicht messen.

Mehrfachauswahl zählt für `Q-LAENGE`, `Q-LAENGE-LEKTION` und die Rate-Quoten nicht, weil „die längste Option“ dort keine eindeutige Strategie ist. `Q-BEGRUENDUNG` gilt für jede richtige Option, auch bei Mehrfachauswahl.

### 2. Ratsche pro Phase

- `npm run lernqualitaet` misst alle Phasen und gibt die Rate-Quoten aus („immer die längste“, „bei `fest` immer A“, Zufall). Ziel nach der Überarbeitung: „längste“ höchstens 10 Prozentpunkte über Zufall.
- `scripts/lernqualitaet.json` enthält eine Strikt-Liste. Für Phasen darin sind Verstösse **Fehler** in `npm run validate` und damit in der CI. Für alle anderen Phasen gibt der Validator nur eine zusammenfassende Warnzeile pro Phase aus.
- Eine Phase kommt in die Strikt-Liste, sobald sie überarbeitet ist und keine Verstösse mehr hat. Sie wird nicht wieder entfernt. So kann die Qualität nur steigen.
- Begründete Ausnahmen stehen mit Pflichtfeld `grund` in derselben Datei. Der Bericht listet sie separat und markiert solche, die nicht mehr greifen.

## Konsequenzen

- Die Inhalts-Agents (Auftrag 4) haben eine objektive Arbeitsliste pro Lektion und wissen, wann eine Phase fertig ist.
- Neue Inhalte in strikten Phasen können die Rate-Muster nicht wieder einführen, ohne dass die CI fehlschlägt.
- Heute ist `strikt` leer; der Validator bleibt grün und zeigt 13 Warnzeilen (insgesamt rund 1 550 Hinweise).
- Die Regeln messen Form, nicht Inhalt: Eine Frage kann alle Regeln einhalten und trotzdem schlecht sein. Die Abnahme aus Sicht eines Lernenden (Auftrag 6) bleibt nötig.
- Eine Regel wie `Q-LAENGE` lässt sich mechanisch „erfüllen“, etwa durch künstlich verlängerte falsche Optionen. Das widerspricht der Richtlinie „plausible Ablenker“ und muss im Review auffallen.
- Verworfen: Regeln als Fehler für alle Phasen sofort (die CI wäre bis zum Ende von Welle 2 rot) und Regeln nur als Bericht ohne CI (die Qualität könnte unbemerkt wieder sinken).
