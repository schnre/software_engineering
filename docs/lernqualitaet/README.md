# Lernqualität: Prüfbericht und Arbeitsplan

- Stand: 2026-12-10, nach dem Merge von PR #4 (Theorie und Spickzettel)
- Zweck: Die App soll nicht nur Wissen abfragen, sondern dafür sorgen, dass man die Inhalte **versteht** und **langfristig behält**.
- Dieses Dokument ist der gemeinsame Rahmen für alle Agents. Jeder Agent liest zuerst diese Datei und danach seinen eigenen Auftrag (`agent-*.md`).
- Die Forschungsgrundlage mit Quellen und Belastbarkeit jeder Massnahme steht in [forschung.md](forschung.md).

## 1. Befund

Gemessen über alle 168 Lektionen und 913 Übungen (Skript in Auftrag 1).

### Was schon gut ist

- Fachlich sorgfältige Erklärungen mit Mechanismus statt Merkregel (z. B. „`std::move` ist nur ein Cast“, NRVO, `noexcept` beim Wachsen eines Vektors).
- Jede Auswahl-Übung hat Begründungen pro Option, jede Lektion hat Praxis-Karte, Labor, Begriffe und Primärquellen.
- Abrufen statt Lesen, sofortige Korrektur, Leitner-Boxen, Mischtraining.

### Was das Verstehen und Behalten heute verhindert

| # | Befund | Zahl | Folge für den Lernenden |
|---|---|---|---|
| B1 | Die richtige Option ist die **längste** | 432 von 523 Einfachauswahl-Fragen (83 %); in 108 Lektionen ausnahmslos. Median: richtige Option 2,3-mal so lang wie die falschen | Man kann ohne Wissen richtig raten. Richtige Antworten sagen nichts über Verständnis aus |
| B2 | Bei fester Reihenfolge (`fest: true`) steht die richtige Option meist an erster Stelle | 58 von 73 | Zweites Rate-Muster: „A nehmen“ |
| B3 | Die Begründung der **richtigen** Option ist leer oder fast leer („Richtig.“) | 423 von 523 | Wer richtig geraten hat, erfährt nicht, *warum* es richtig ist |
| B4 | Fast nur Wiedererkennen | Alle 538 Auswahl-Fragen und alle 105 Lückentexte (mit Bausteinen) verlangen nur Wiedererkennen; keine einzige Übung verlangt, etwas selbst zu formulieren | Freier Abruf festigt mehr als Wiedererkennen. Das Gefühl „kann ich“ ist trügerisch |
| B5 | Wiederholt wird **nur, was falsch war** | Richtig beantwortete (auch richtig geratene) Übungen kommen nie wieder | Was man einmal wusste, wird vergessen, ohne dass die App es merkt |
| B6 | Wiederholung zeigt immer **dieselbe** Übung | – | Man merkt sich die Antwort auf diese Frage, nicht das Konzept |
| B7 | Theorie vor den Übungen fehlt fast überall | 3 von 168 Lektionen | Einsteiger raten bei der ersten Frage, statt nachzudenken |
| B8 | Kaum Hilfen beim Denken | 3 von 913 Übungen haben einen Tipp | Wer feststeckt, kann nur raten oder aufgeben |
| B9 | Kein Überblick, wo die Lücken sind; kein Abschluss pro Modul | – | Man weiss nicht, was man nochmals ansehen sollte. Wissen bleibt in Lektionen isoliert |
| B10 | Theorie ist nur beim Starten einer Lektion erreichbar | – | Nachschlagen beim Wiederholen ist umständlich |

## 2. Ziel: Woran wir „verstanden“ messen

Eine Lektion ist gut, wenn ein Lernender danach

1. erklären kann, **warum** etwas so ist (nicht nur *was*),
2. das Konzept in einer **neuen** Situation erkennt und anwendet,
3. es **nach Wochen** noch abrufen kann,
4. und die App dabei nicht durch Rate-Muster „schlägt“.

Daraus folgen die Lernprinzipien für alle Änderungen:

Belege und Grenzen jedes Prinzips: [forschung.md](forschung.md).

| Prinzip | Umsetzung |
|---|---|
| Advance Organizer, Elaboration, Pretesting | Theorie mit „Warum gibt es das?“ in jeder Lektion, davor eine kurze Vorab-Frage zum Nachdenken (B7) |
| Abrufen statt Wiedererkennen (retrieval practice, generation effect) | Selbsterklärung in eigenen Worten, Lückentext ohne Bausteine in der Wiederholung (B4) |
| Faire Prüfung | Keine Rate-Muster mehr, gemessen und in der CI erzwungen (B1, B2). Drei Optionen genügen, wenn jeder Ablenker plausibel ist |
| Feedback erklärt den Mechanismus | Begründung auch für die richtige Option (B3) |
| Verteiltes Wiederholen von allem | Jede Übung kommt in die Leitner-Boxen, „geraten“ zählt wie falsch (B5) |
| Selbsteinschätzung (Metakognition) | „Sicher gewusst / eher geraten“ nach richtigen Antworten (B5) |
| Gestufte Hilfe | Tipps, die eine Denkrichtung geben, nicht die Lösung (B8) |
| Integration und Transfer | Modul-Check mit gemischten Übungen und Transferfragen, Lückenübersicht (B6, B9) |

**Bewusst nicht:** kein Backend, keine KI-Bewertung von Freitext, keine Konten. Freitext wird vom Lernenden selbst gegen eine Musterantwort geprüft (Selbstbewertung mit Checkliste).

## 3. Aufträge und Reihenfolge

| Auftrag | Datei | Welle | Dateien im Fokus |
|---|---|---|---|
| 1 Qualitätsmessung und Validator-Regeln | [agent-01-qualitaetsmessung.md](agent-01-qualitaetsmessung.md) | 1 | `scripts/`, `tests/`, `package.json` |
| 2 Wiederholung für alles, Selbsteinschätzung | [agent-02-wiederholung.md](agent-02-wiederholung.md) | 1 | `src/progress/`, `src/ui/sitzung.ts`, `src/ui/wiederholen.ts`, `src/exercises/lueckentext.ts` |
| 3 Neuer Übungstyp „Erklären“ | [agent-03-erklaeren-uebung.md](agent-03-erklaeren-uebung.md) | 1 | `src/exercises/erklaeren.ts`, `schema/`, `src/types.ts` |
| 4a–4f Inhalte überarbeiten, je zwei bis drei Phasen | [agent-04-inhalte.md](agent-04-inhalte.md) | 2 | `content/phase-*`, `content/spickzettel/` |
| 5 Modul-Check, Lückenübersicht, Theorie jederzeit | [agent-05-modulcheck-und-luecken.md](agent-05-modulcheck-und-luecken.md) | 2 | `src/ui/`, `src/engine/` |
| 6 Abnahme aus Sicht eines Lernenden | [agent-06-abnahme.md](agent-06-abnahme.md) | 3 | Bericht, kleine Korrekturen |

- **Welle 1** (Aufträge 1, 2, 3) läuft parallel. Die Aufträge berühren sich nur in `src/exercises/index.ts` (siehe dort).
- **Welle 2** startet, wenn Welle 1 auf `main` ist: Die Inhalts-Agents brauchen das Mess-Skript (1) und den neuen Übungstyp (3). Die sechs Inhalts-Agents und Auftrag 5 laufen parallel.
- **Welle 3** startet, wenn alles andere auf `main` ist.

### Agents starten

Für jeden Auftrag eine eigene Claude-Code-Sitzung mit dem Repository `schnre/software_engineering` und diesem Prompt:

```text
Lies docs/lernqualitaet/README.md und danach docs/lernqualitaet/<auftrag>.md
(bei Auftrag 4 zusätzlich deine Zuteilung: Agent 4<x>). Setze den Auftrag
vollständig um. Arbeite auf dem Branch, der im Auftrag steht, und eröffne
am Ende einen Pull Request nach main.
```

## 4. Gemeinsame Regeln für alle Agents

### Branches und Pull Requests

- Ein Branch pro Auftrag, abgezweigt vom aktuellen `main`, Name steht im Auftrag. Vor dem Pull Request `main` hineinmergen und Konflikte lösen.
- Ein Pull Request pro Auftrag (Inhalts-Agents: einer pro Agent). Beschreibung: was, warum, wie geprüft, offene Punkte.
- Vor jedem Commit grün: `npm run validate && npx tsc --noEmit && npm test && npm run build`.

### Daten und Fortschritt der Lernenden nie kaputt machen

- **Leitner-Schlüssel** sind `<lektions-id>#<schritt-id oder position>`. Bestehende Schritte **nie** umsortieren, einfügen, löschen oder im Typ ändern. Neue Schritte nur **am Ende** von `schritte` anhängen und ihnen eine `id` geben.
- Der gespeicherte Fortschritt (`localStorage`, Export/Import) muss nach jeder Änderung weiter geladen werden. Formatänderungen nur mit Migration und Test.
- `korrekt` ist ein Index: Wer Optionen ergänzt oder umstellt, passt `korrekt` und `begruendungen` mit an.

### Inhalte

- Deutsch in Schweizer Rechtschreibung, `ss` statt `ß`. Fachbegriffe beim ersten Auftreten erklären, englischer Begriff in Klammern.
- JSON-Dateien **gezielt editieren** (Textersetzung, Edit-Werkzeug), nicht per `JSON.parse`/`stringify` neu schreiben: Die Formatierung würde sich ändern, und Diffs werden unlesbar.
- Fachliche Aussagen gegen Primärquellen prüfen (cppreference, Compiler-Dokumentation, Normentexte in eigenen Worten). Unsicheres nicht behaupten. Compiler-Ausgaben wenn möglich mit echten Werkzeugen erzeugen.
- Die Theorie bereitet auf die Übungen vor, sagt aber ihre Lösungen nicht wörtlich vor.

### Oberfläche

- Vanilla TypeScript mit `h()` aus `src/ui/dom.ts`, kein Framework, keine neuen Laufzeit-Abhängigkeiten.
- Bedienbar mit Tastatur, Maus und Touch; `aria`-Attribute wie im bestehenden Code; heller und dunkler Modus; Handy ab 360 px.
- Styles mit den CSS-Variablen aus `src/styles.css`.
- Neue Abläufe bekommen Tests (Logik in `tests/*.test.ts`, Abläufe in `tests/app.test.ts` mit jsdom).

### Dokumentation

- README aktualisieren, wenn sich Felder, Übungstypen oder Abläufe ändern.
- Architektur-Entscheidungen als ADR. Reservierte Nummern, damit es keine Konflikte gibt: **0010** Auftrag 2, **0011** Auftrag 3, **0012** Auftrag 5, **0013** Auftrag 1.

## 5. Fertig ist es, wenn

- `npm run lernqualitaet` für **alle** Phasen keine Warnungen mehr meldet und die Schwellen in der CI erzwungen werden,
- jede Lektion Theorie, mindestens eine „Erklären“-Übung und Tipps bei Code-Übungen hat,
- jede beantwortete Übung in der Wiederholung landet und „geraten“ wie falsch behandelt wird,
- es pro Modul einen Modul-Check und eine Lückenübersicht gibt,
- der Rate-Test aus Auftrag 6 mit reinen Rate-Strategien höchstens die Zufallsquote erreicht,
- und der Abnahmebericht keine offenen schweren Punkte enthält.
