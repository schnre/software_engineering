# 0009 – Theorieteil pro Lektion und Spickzettel

- Status: Angenommen
- Datum: 2026-12-08
- Ergänzt: [0005](0005-lerndidaktik.md)

## Kontext

167 von 168 Lektionen beginnen direkt mit einer Quizfrage. Das folgt dem Prinzip *Erst denken, dann erklären* aus ADR 0005 und funktioniert gut für Lernende, die das Thema schon ungefähr kennen. Einsteiger raten dagegen bei der ersten Frage, lesen die Erklärung und verstehen trotzdem nicht, **warum** etwas so ist: Woher kommt das Problem, das ein Muster löst? Wann passt es, wann nicht?

Ausserdem fehlte ein Ort zum Nachschlagen. Das Glossar erklärt Begriffe, beantwortet aber keine Entscheidungsfragen wie „Nehme ich hier `virtual`, ein Template oder `std::variant`?“.

## Entscheidung

### 1. Optionaler Theorieteil vor der ersten Übung (`theorie`)

Eine Lektion kann ein Feld `theorie` mit `warum` (Problem und Herkunft), `kern` (Kernidee, höchstens etwa 150 Wörter), optional `code` oder `tabelle`, einem `merksatz` und Links auf `spickzettel` haben.

Didaktische Begründung:

- **Advance Organizer (Ausubel):** Ein kurzer, übergeordneter Rahmen vor dem eigentlichen Lernstoff gibt neuen Informationen einen Ort, an dem sie andocken können. Gerade bei Architekturthemen fehlt Einsteigern dieses Vorwissen.
- **Elaboration („Warum?“):** Wer versteht, *warum* etwas so ist, behält es besser und kann es auf neue Situationen übertragen. Der Block „Warum gibt es das?“ beantwortet genau diese Frage, bevor die Details kommen.
- **Expertise-Reversal-Effekt:** Was Einsteigern hilft, kann Fortgeschrittene bremsen. Die Theorie ist deshalb kurz (Validator warnt ab 220 Wörtern), mit einem Knopf schnell übersprungen und in der Sitzung nur auf Wunsch über das Buch-Symbol als Dialog erreichbar.

Die Theorie ist bewusst **ein eigenes Feld und kein neuer Schritt**. Die Wiederholungs-Boxen merken sich Übungen über ihre Position in `schritte`. Ein zusätzlicher Erklär-Schritt am Anfang würde alle Schlüssel verschieben und den gespeicherten Leitner-Fortschritt aller Lernenden für diese Lektion entwerten.

**Retrieval Practice und Leitner bleiben unverändert:** Die Übungen, ihre Reihenfolge, die Regel „mindestens die Hälfte sind Übungen“ und die Wiederholung falsch beantworteter Übungen gelten weiter. Die Theorie zählt nicht als Schritt und gibt keine XP.

### 2. Spickzettel als eigener Bereich

Unter `content/spickzettel/<id>.json` liegen Nachschlagekarten mit einer Entscheidungshilfe („Wenn du … → dann“) und Einträgen mit *Löst das Problem*, *Einsetzen, wenn …*, *Lieber nicht, wenn …*, Code-Skelett, Preis, verwandten Einträgen und Links auf Lektionen. Erreichbar über den Navigationspunkt *Spickzettel* und aus der Theorie heraus.

- Die Gegenüberstellung von *wann* und *wann nicht* ist selbst eine Form der Elaboration: Ein Muster versteht erst, wer auch seine Grenzen kennt.
- Die Links in beide Richtungen (Eintrag → Lektion, Theorie → Spickzettel) verbinden Nachschlagen und Üben.
- Spickzettel ersetzen keine Übungen. Sie sind für die Arbeit nach der Lektion gedacht, etwa im Code-Review.

### Technische Umsetzung

- Schema `schema/spickzettel.schema.json`, das `code` aus `lesson.schema.json` wiederverwendet.
- `scripts/validate-content.mjs` prüft Spickzettel (Dateiname = id, eindeutige Eintrag-ids, existierende Verweise, kein „ß“) und dass `theorie.spickzettel` existiert.
- Laden per `import.meta.glob`, Darstellung in `src/ui/theorie.ts` und `src/ui/spickzettel.ts` ohne neue Abhängigkeiten.

## Konsequenzen

- Theorie wird schrittweise ergänzt, beginnend mit SOLID, State Machine und den drei Formen der Polymorphie. Lektionen ohne Theorie funktionieren wie bisher.
- Autorinnen und Autoren müssen darauf achten, dass die Theorie die Übungen vorbereitet, aber nicht einfach die Lösungen vorsagt. Die Übungen sollen weiterhin Abruf und Anwendung verlangen.
- Die mobile Navigation hat fünf statt vier Einträge. Die Beschriftungen bleiben einzeilig und werden unter 440 px kleiner.
- **Verworfen:** Theorie als zusätzlicher `erklaerung`-Schritt (verschiebt Leitner-Schlüssel, siehe oben); Theorie fest vor jeder Lektion ohne Überspringen (Expertise-Reversal); Spickzettel als Teil des Glossars (Entscheidungsfragen passen nicht in eine Begriffsliste).

### Nachtrag: Vorab-Frage und Theorie jederzeit

Seit [0012](0012-modul-check-und-luecken.md) zeigt die Theorieseite vor einer Sitzung oben eine Vorab-Frage zum Nachdenken (Pretesting), ohne Optionen und ohne Bewertung. Die Theorie ist ausserdem jederzeit unter `#/lektion/<id>/theorie` erreichbar und in Wiederholung und Mischtraining pro Übung über das Buch-Symbol.
