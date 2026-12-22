# Architecture Decision Records

Hier sind die wichtigen Architektur-Entscheidungen der Engineering Academy festgehalten. Jede Entscheidung steht in einer eigenen Datei mit Kontext, Entscheidung und Konsequenzen.

| Nr. | Titel | Status |
|---|---|---|
| [0001](0001-statische-app-ohne-backend.md) | Statische App ohne Backend | Angenommen |
| [0002](0002-inhalte-als-json.md) | Inhalte als JSON, App als Engine | Angenommen |
| [0003](0003-vite-typescript-ohne-framework.md) | Vite und TypeScript ohne UI-Framework | Angenommen |
| [0004](0004-fortschritt-im-localstorage.md) | Fortschritt im localStorage mit Export/Import | Angenommen |
| [0005](0005-lerndidaktik.md) | Lerndidaktik und Erweiterungen gegenüber der Vorgabe | Angenommen |
| [0006](0006-ci-validierung-vor-deployment.md) | Validierung als Bedingung für das Deployment | Angenommen |
| [0007](0007-eigener-syntax-highlighter.md) | Eigener Syntax-Highlighter | Angenommen |
| [0008](0008-embedded-architektur-und-neues-design.md) | Embedded, Systemarchitektur, Sicherheit und neues Design | Angenommen |
| [0009](0009-theorie-und-spickzettel.md) | Theorieteil pro Lektion und Spickzettel | Angenommen |
| [0010](0010-wiederholung-aller-uebungen.md) | Verteiltes Wiederholen aller Übungen mit Selbsteinschätzung | Angenommen, teilweise ersetzt durch 0014 |
| [0011](0011-selbsterklaerung.md) | Selbsterklärung mit Musterantwort und Selbstbewertung | Angenommen |
| [0012](0012-modul-check-und-luecken.md) | Modul-Check und Lückenübersicht | Angenommen |
| [0013](0013-messbare-qualitaetsregeln.md) | Messbare Qualitätsregeln für Übungen | Angenommen |
| [0014](0014-wiederholung-entlasten.md) | Wiederholung entlasten und Lehrplan-Lücken schliessen | Angenommen |

## Neue ADR anlegen

1. Nächste freie Nummer wählen, Datei `NNNN-kurzer-titel.md` anlegen.
2. Vorlage unten kopieren und ausfüllen.
3. Tabelle oben ergänzen.
4. ADRs werden nicht nachträglich umgeschrieben. Ändert sich eine Entscheidung, entsteht eine neue ADR, und die alte bekommt den Status *Ersetzt durch NNNN*.

```markdown
# NNNN – Titel

- Status: Vorgeschlagen | Angenommen | Ersetzt durch NNNN
- Datum: JJJJ-MM-TT

## Kontext
Welches Problem lösen wir? Welche Kräfte und Randbedingungen wirken?

## Entscheidung
Was haben wir entschieden?

## Konsequenzen
Was wird dadurch einfacher, was schwieriger? Welche Alternativen haben wir verworfen und warum?
```
