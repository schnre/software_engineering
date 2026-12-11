# Auftrag 4: Inhalte überarbeiten (sechs Agents, je zwei bis drei Phasen)

- Welle: 2 (Start erst, wenn Auftrag 1 und 3 auf `main` sind)
- Branch: `lernqualitaet/04<x>-inhalte-phase-<von>-<bis>`, z. B. `lernqualitaet/04a-inhalte-phase-1-2`
- Vorher lesen: [README.md](README.md), README des Repositories (Abschnitte zu Übungstypen, `theorie`, Spickzetteln, Qualitätsregeln), die drei Lektionen mit Theorie als Vorbild: `content/phase-10/p10-m1-l1.json`, `p10-m4-l1.json`, `p10-m5-l1.json`, und `content/spickzettel/architekturmuster.json`

## Zuteilung

| Agent | Phasen | Lektionen | Spickzettel, die du neu anlegst |
|---|---|---|---|
| 4a | 1 Unter der Haube, 2 C++-Fundamente | 36 | `build-fehler` „Compiler-, Linker- oder Laufzeitfehler? Fehler deuten“ · `ressourcen-und-besitz` „Besitz, Lebenszeit, Smart Pointer, Rule of Zero“ |
| 4b | 3 Fortgeschrittenes C++, 4 Testen und Debuggen | 26 | `templates-werkzeuge` „Welches Template-Werkzeug wann (Overload, `if constexpr`, Concept, SFINAE)“ · `debug-werkzeuge` „Welches Werkzeug für welchen Fehler (gdb, Sanitizer, Valgrind, clang-tidy, bisect)“ |
| 4c | 5 Nebenläufigkeit, 6 Embedded-Hardware | 25 | `synchronisation` „Mutex, Atomic, Condition Variable, Future: was wann“ · `busse-und-peripherie` „UART, SPI, I²C, CAN: welcher Bus wann“ |
| 4d | 7 Embedded-Software und RTOS, 8 CI/CD | 26 | `rtos-primitive` „Queue, Semaphore, Mutex, Event: was wann“ · `pipeline-stufen` „Welche Prüfung in welche Pipeline-Stufe“ |
| 4e | 9 Architektur grosser Projekte, 10 Architektur-Konzepte | 27 | Bestehende Spickzettel `architekturmuster` und `prinzipien` prüfen und ergänzen; neu `abhaengigkeiten` „Abhängigkeiten, Zyklen, API/ABI: Symptome und Gegenmittel“ |
| 4f | 11 Systemarchitektur, 12 Sicherheit, 13 Senior | 28 | `architekturstile-ipc` „Architekturstil und IPC-Mechanismus wählen“ · `safety-security` „Normen, Integritätsstufen und Massnahmen im Überblick“ |

Die Lektionen p10-m1-l1, p10-m4-l1 und p10-m5-l1 haben schon Theorie und (aus Auftrag 3) eine Erklären-Übung. Agent 4e prüft sie nach denselben Regeln, hängt dort aber keine zweite Erklären-Übung an.

## Ziel pro Lektion

Nach deiner Arbeit erfüllt jede Lektion deiner Phasen:

1. **Theorie** vor den Übungen (`theorie`).
2. **Faire Auswahl-Übungen**: keine Rate-Muster, Begründung auch für die richtige Option.
3. **Tipps** bei Code-Übungen, Lückentexten und Erklären-Übungen.
4. **Eine Erklären-Übung** am Ende (`typ: "erklaeren"`).
5. `npm run lernqualitaet -- --phase <n>` meldet **keine** Verstösse.

Arbeite **Modul für Modul** und committe nach jedem Modul. Am Ende trägst du deine Phasen in `scripts/lernqualitaet.json` unter `strikt` ein.

## So gehst du bei einer Lektion vor

### Schritt 0: Lektion verstehen

Lies die ganze Lektion, inklusive Begründungen, Praxis und Labor. Beantworte die Übungen selbst, **bevor** du etwas änderst, und notiere dir: Was muss man wissen, um sie *durch Nachdenken* zu lösen? Daraus entsteht die Theorie.

### Schritt 1: Theorie schreiben

```json
"theorie": {
  "warum": "1–3 Sätze: Welches Problem gab es, bevor es das gab? Woher kommt es?",
  "kern": "Kernidee in Markdown, höchstens etwa 150 Wörter. Mechanismus statt Liste von Fakten.",
  "code": { "…": "optional: kleinstes Beispiel, mit anmerkungen" },
  "tabelle": { "…": "optional: Vergleich oder Symptom → Ursache" },
  "merksatz": "Ein Satz, den man in drei Wochen noch weiss.",
  "spickzettel": ["optional: ids passender Spickzettel"]
}
```

- `warum` beantwortet die Frage eines Einsteigers: „Wozu brauche ich das?“ Konkret, mit Folgen (Absturz, langsamer Build, nicht testbar …).
- `kern` erklärt den **Mechanismus**, aus dem sich die Antworten ableiten lassen. Er nennt nicht die Lösung jeder Übung. Prüffrage: Kann jemand, der nur die Theorie gelesen hat, die erste Übung *durch Nachdenken* lösen, ohne sie auswendig zu kennen? Dann ist sie gut.
- Höchstens 220 Wörter zusammen (`warum` + `kern` + `merksatz`). Code und Tabelle zählen nicht.
- Einfügen per Textersetzung direkt vor `"schritte": [` (siehe README, Abschnitt Theorie).

### Schritt 2: Auswahl-Übungen fair machen

Für jede `multiple-choice`, `code-lesen`, `terminal-deuten`:

- **Länge angleichen.** Die richtige Option darf nicht die einzige ausführliche sein. Entweder die richtige kürzen (das Detail gehört in die Begründung) oder die falschen genauso präzise formulieren.
- **Ablenker aus echten Fehlvorstellungen.** Jede falsche Option soll etwas sein, das ein Lernender tatsächlich glauben könnte („`std::move` verschiebt sofort“, „`volatile` macht Zugriffe atomar“). Keine offensichtlich absurden Optionen.
- **Drei Optionen genügen**, wenn beide Ablenker plausibel sind; das ist laut Forschung meist optimal ([forschung.md](forschung.md)). Ein schwacher Ablenker wird ersetzt, nicht durch einen vierten ergänzt. Eine vierte Option nur, wenn es eine weitere *echte* Fehlvorstellung gibt; dann `begruendungen` ergänzen und `korrekt` prüfen.
- **Begründung der richtigen Option** erklärt *warum* (mindestens 8 Wörter), nicht „Richtig.“. Wer richtig geraten hat, soll hier lernen.
- **`fest: true`** nur bei natürlicher Reihenfolge (Zahlen, Ja/Nein, Kompiliert/Compilerfehler/Linkerfehler). Die richtige Option soll dabei nicht systematisch an erster Stelle stehen; wenn nötig, die Reihenfolge der Optionen ändern und `korrekt` und `begruendungen` anpassen.

Beispiel aus `p2-m3-l2` (Move-Konstruktor):

```text
vorher
  A (richtig) `b` übernimmt den internen Speicherblock von `a`, statt alle Texte zu duplizieren. `a` bleibt leer zurück
  B           Die Texte werden komprimiert und dann kopiert
  C           `b` wird zu einer Referenz auf `a`
  Begründung A: "Richtig. Ressourcen werden übernommen, nicht dupliziert."

nachher
  A (richtig) `b` übernimmt den Speicherblock von `a`, `a` bleibt leer zurück
  B           `b` bekommt Kopien der Texte, danach wird `a` gelöscht
  C           `b` wird zu einem zweiten Namen (Referenz) für `a`
  Begründung A: "Ein Vektor besteht intern aus Zeiger, Grösse und Kapazität. Verschieben kopiert nur diese drei Werte und setzt sie in `a` zurück, deshalb kostet es konstante Zeit."
```

B und C sind jetzt echte Fehlvorstellungen (Kopieren mit Aufräumen, Referenz), alle Optionen sind ähnlich lang. Drei Optionen genügen.

### Schritt 3: Lückentexte

- Bausteine behalten (in der Lektion soll der Lückentext lösbar bleiben), aber mindestens einen **plausiblen Ablenker** mehr als Lücken (`Q-BAUSTEINE`).
- `loesungen` so vollständig, dass die Eingabe ohne Bausteine (Wiederholung ab Box 3, Auftrag 2) fair ist: Varianten mit und ohne Leerzeichen, gängige Schreibweisen.

### Schritt 4: Tipps (`hinweis`)

Für `code-lesen`, `fehler-finden`, `lueckentext`, `erklaeren`: ein Satz, der eine **Denkrichtung** gibt, nicht die Lösung. Gut: „Welche Lebenszeit hat das temporäre Objekt in Zeile 3?“ Schlecht: „Zeile 3 ist falsch.“

### Schritt 5: Erklären-Übung anhängen

Eine `erklaeren`-Übung **am Ende** von `schritte`, mit `id`. Sie fragt nach dem **Warum** oder nach einer **Entscheidung in einer neuen Situation** (Transfer), nicht nach einer Definition. 2–4 Kernpunkte, Musterantwort 2–5 Sätze, Tipp.

- Kernpunkte so konkret, dass man eindeutig sagen kann, ob die eigene Antwort sie enthält. Lernende überschätzen sich beim Selbstbewerten; Punkt-für-Punkt-Checklisten senken das ([forschung.md](forschung.md)). Schlecht: „versteht das Konzept“. Gut: „nennt die starke Ausnahmegarantie“.
- Gut: „Ein Kollege entfernt `noexcept` vom Move-Konstruktor einer Klasse. Danach wird `std::vector<Klasse>` beim Wachsen deutlich langsamer, obwohl das Ergebnis gleich bleibt. Warum?“
- Schlecht: „Was ist ein Move-Konstruktor?“

Schritte gesamt höchstens 10. Wenn eine Lektion schon 10 hat: im PR melden, nichts löschen.

### Schritt 6: Fachlich prüfen

Jede neue oder geänderte Aussage gegen eine Primärquelle prüfen (cppreference, GCC/Clang-Doku, CMake-Doku, Herstellerdoku, Normtexte in eigenen Worten). Compiler-Ausgaben, wo möglich, mit echten Werkzeugen erzeugen (`g++`, `clang`, `nm`, `objdump` sind im Container installierbar). Was du nicht prüfen kannst, nicht behaupten, sondern im PR als offenen Punkt nennen.

## Spickzettel

Lege die zwei Spickzettel aus deiner Zuteilung an (Schema und Vorbild: `content/spickzettel/architekturmuster.json`). Jeder mit Entscheidungshilfe (8–15 Zeilen „Wenn du …“), 6–15 Einträgen, jeweils mit Code oder Beispiel **mit Anmerkungen**, „Einsetzen, wenn“, „Lieber nicht, wenn“, Preis und Links auf deine Lektionen. Verlinke sie aus der Theorie der passenden Lektionen (`theorie.spickzettel`).

## Regeln, die du nicht brechen darfst

- Bestehende Schritte nicht umsortieren, einfügen, löschen oder im Typ ändern (Leitner-Schlüssel). Neue Schritte nur am Ende, mit `id`.
- JSON gezielt per Textersetzung ändern, nicht neu formatieren.
- Kein „ß“. Schweizer Rechtschreibung.
- Ausnahmen in `scripts/lernqualitaet.json` nur mit fachlichem Grund und höchstens eine Handvoll pro Phase.

## Abnahme

- `npm run lernqualitaet -- --phase <n>` ohne Verstösse für jede deiner Phasen, Phasen in `strikt` eingetragen.
- `npm run validate && npx tsc --noEmit && npm test && npm run build` grün.
- Stichprobe im Browser: pro Phase zwei Lektionen komplett durchgespielt (Theorie lesen, Übungen lösen, Erklären-Übung).
- PR-Beschreibung mit: Zahlen vorher/nachher aus `npm run lernqualitaet`, Liste geprüfter Quellen, offene fachliche Punkte.
