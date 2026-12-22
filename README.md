# Engineering Academy

Software Engineering für C++- und Embedded-Entwickler in kurzen, spielerischen Lektionen, ähnlich wie Mimo oder Duolingo. Der Lernpfad führt von Compiler, Linker und Build-Systemen über modernes C++, Testen und Nebenläufigkeit zu Mikrocontrollern, RTOS und Embedded Linux, weiter zu CI/CD, Architektur auf allen Ebenen, funktionaler Sicherheit und Security bis zu den Kompetenzen, die einen Senior ausmachen.

**Live:** https://schnre.github.io/software_engineering/

- Lektionen von 3 bis 7 Minuten, mindestens die Hälfte jeder Lektion sind Übungen
- 9 Übungstypen, darunter „Erklären“ in eigenen Worten mit Selbstbewertung, alle per Antippen, Maus oder Tastatur bedienbar
- XP, Tages-Streak, einstellbares Tagesziel, Level (Junior → Mid → Senior → Principal), 17 Abzeichen
- Verteiltes Wiederholen nach dem Leitner-System (5 Boxen plus Kontrolle gemeisterter Übungen): alles Falsche und Geratene, dazu pro Lektion die besten sicher gewussten Übungen, mit Selbsteinschätzung „Sicher gewusst / eher geraten“, und Mischtraining über Module hinweg
- Kurzer Theorieteil vor den Übungen (Warum? Kernidee, Merksatz), während der Lektion jederzeit nachlesbar
- Spickzettel zum Nachschlagen, z. B. welches C++-Architekturmuster man wann einsetzt
- Labor-Aufgaben für den eigenen Rechner, Glossar, Links auf Primärquellen
- Modernes, verspieltes Design: Lernpfad im Zickzack, Farbe pro Phase, Fortschrittsringe, Aktivitätskalender, Konfetti bei Erfolgen
- Kein Backend, keine Konten, keine Tracker. Der Fortschritt bleibt im Browser und lässt sich als JSON exportieren
- Funktioniert offline, installierbar als App, heller und dunkler Modus

## Lernpfad

| Phase | Inhalt | Lektionen |
|---|---|---|
| 1 Unter der Haube | Präprozessor, Compiler, Linker, ODR, Linkage, Mangling, Bibliotheken, ELF, Linker-Skripte, Toolchains, Cross-Kompilierung, Make, CMake, Ninja, Bazel, reproduzierbare Builds | 18 |
| 2 C++-Fundamente | Speicherlayout, Lebenszeit, RAII, Smart Pointers, Wertkategorien, Move-Semantik, Rule of Zero, vtable, Slicing, Templates, `constexpr`, Undefined Behavior, Fehlerbehandlung, fremde Codebases lesen, Initialisierung, Ganzzahl-Umwandlungen, `auto` und `decltype`, Container, Iteratoren, Algorithmen | 25 |
| 3 Fortgeschrittenes C++ | Variadische Templates, Fold Expressions, Type Traits, SFINAE, `if constexpr`, Concepts, Lambdas, Ranges, Wertsemantik, `<=>`, Operatoren, `span`, `variant`, PMR, Alignment, `bit_cast`, Koroutinen, Module, C++11 bis C++26, Überladungsauflösung, ADL, Perfect Forwarding | 16 |
| 4 Testen, Debuggen, Analysieren | GoogleTest, Fixtures, GoogleMock, Testpyramide, TDD, gdb, Core Dumps, `git bisect`, Sanitizer, Valgrind, Warnungen, clang-tidy, clang-format | 12 |
| 5 Nebenläufigkeit und Performance | Threads, Data Races, Mutexe, Deadlocks, Condition Variables, Futures, Atomics, Speichermodell, Caches, Profiling, Allokationen | 10 |
| 6 Embedded: Hardware verstehen | Mikrocontroller, Memory-mapped I/O, `volatile`, Bitmanipulation, Register in C++, Takt, GPIO, Timer, PWM, Interrupts, ISR-Daten, UART, SPI, I²C, CAN, ADC, DMA, Startcode, Bootloader, Updates, Watchdog, Low Power | 15 |
| 7 Embedded-Software und RTOS | Superloop, Echtzeit, WCET, RMS, Tasks, Scheduler, Queues, Mutexe, Prioritätsinversion, Speicher ohne Heap, ETL, Kosten von Sprachmitteln, Zero-Cost-Abstraktionen, Embedded Linux, Device Tree, Yocto, PREEMPT_RT, SWD, GDB, HardFaults, Tracing | 13 |
| 8 CI/CD | CI, Continuous Delivery, Pipeline-Stufen, Quality Gates, Jenkins, Jenkinsfile, Shared Libraries, GitHub Actions, die Pipeline dieser App, Branching, Rebase, Logs, Metriken, Traces, SLOs, Alarme, Postmortems | 15 |
| 9 Architektur in grossen Projekten | Kohäsion und Kopplung, Module schneiden, Header als Verträge, API/ABI, Include-Hygiene, Dependency Injection, Zyklen, Paketmanager, Code-Reviews | 10 |
| 10 Architektur-Konzepte in C++ | SOLID, Law of Demeter, Komposition, Schichten, HAL, Ports & Adapters, State Machine, Observer, Strategy, Adapter, Facade, Singleton, Templates vs. `virtual`, CRTP, PIMPL, starke Typen, MISRA, ADRs | 17 |
| 11 Architekturstile und Systemarchitektur | Architekturstile, Publish-Subscribe, Active Objects, HSM, Plugins, ABI, Pipes & Filters, IPC, Shared Memory, Serialisierung, Endianness, Protobuf, AUTOSAR Classic und Adaptive, SOME/IP, ROS 2, DDS, datenorientiertes Design, ECS, arc42, C4, ATAM | 13 |
| 12 Funktionale Sicherheit und Security | IEC 61508, ISO 26262, IEC 62304, ASIL/SIL, V-Modell, Traceability, MC/DC, sichere Zustände, Redundanz, Contracts, MISRA C++:2023, STRIDE, Cyber Resilience Act, SBOM, Secure Boot, Schlüssel, Härtung, Fuzzing | 7 |
| 13 Senior-Kompetenzen | Technische Schulden, Legacy-Code, Trade-offs, umkehrbare Entscheidungen, Schätzen, Risiken, Kommunikation, Mentoring | 8 |

Zusammen 179 Lektionen. Neue Lektionen lassen sich jederzeit ergänzen, siehe unten. Eine Lektion ist offen, sobald ihre Vorgängerin abgeschlossen ist; später eingefügte Lektionen sperren deshalb nichts, was du schon erreicht hast.

### Wie die Wiederholung funktioniert

- Nach jeder **richtigen** Antwort fragt die App kurz: **„Sicher gewusst“** (vorausgewählt, Taste `S`) oder **„Eher geraten“** (Taste `G`). Die XP ändern sich dadurch nicht, nur die Planung der Wiederholung. Ausnahme: Bei „Erklären“-Übungen ist die Kernpunkt-Checkliste schon die Selbstbewertung; richtig zählt dort als „sicher“.
- Unsichere Übungen kommen **immer** in die Wiederholungs-Boxen, sicher gewusste nur, bis die Lektion **3 Karten** hat. Das gilt auch im Mischtraining und im Modul-Check:

  | Ergebnis | Neue Karte |
  |---|---|
  | falsch | Box 1, heute fällig |
  | richtig, aber „eher geraten“ | Box 1, morgen fällig |
  | richtig und „sicher“, Lektion hat weniger als 3 Karten | Box 2, in 3 Tagen fällig |
  | richtig und „sicher“, Lektion hat schon 3 Karten | keine; die Übung kommt weiter im Mischtraining und im Modul-Check vor |

  Vorrang haben Übungen, bei denen man selbst formuliert oder Code versteht (`erklaeren`, `lueckentext`, `fehler-finden`, `code-lesen`), vor reinem Wiedererkennen.

  Hat eine Übung schon eine Karte, stuft eine schlechtere Antwort sie herunter; eine bessere zieht sie nicht vor.
- In der Wiederholung steigt eine Übung bei „richtig und sicher“ eine Box auf. Falsch oder geraten: zurück in Box 1. Abstände: Box 1 → 1 Tag, Box 2 → 3, Box 3 → 7, Box 4 → 16, Box 5 → 35 Tage.
- Wer eine Übung in Box 5 sicher weiss, hat sie **gemeistert**. Sie kommt alle 90 Tage zur Kontrolle und fällt bei einem Fehler zurück in Box 1.
- Ab Box 3 erscheinen Lückentexte **ohne Bausteine**: Man tippt die Begriffe selbst (freier Abruf statt Wiedererkennen).
- Höchstens 12 Übungen pro Runde, die **dringendsten** zuerst: Verspätung im Verhältnis zum Abstand der Box, bei Gleichstand die niedrigere Box. Möglichst nie zwei Übungen derselben Lektion hintereinander.
- Ist mehr als eine Runde fällig, bietet die App „Stapel entlasten“ an und nimmt überzählige, sicher gewusste Karten heraus. Box 1 und Gemeistertes bleiben.
- **Richtwert:** Bei einer neuen Lektion pro Tag halten zwei Runden pro Tag den Stapel klein (Simulation in `tests/fortschritt.test.ts`, 85 % richtig in der Wiederholung).

Begründung und Belege: [ADR 0010](docs/adr/0010-wiederholung-aller-uebungen.md) und [ADR 0014](docs/adr/0014-wiederholung-entlasten.md).

### Modul-Check, Lücken und Theorie jederzeit

- **Modul-Check:** Sobald alle Lektionen eines Moduls abgeschlossen sind, erscheint am Ende des Moduls ein Pokal-Knoten. Der Check hat bis zu 10 gemischte Übungen aus allen Lektionen des Moduls, zuerst Erklären-Übungen und solche, die zuletzt falsch oder geraten waren. Es gibt keine Theorie und keine zweite Chance während des Checks. Das Ergebnis zeigt den Anteil richtig pro Lektion; Lektionen unter 80 % bekommen „Theorie lesen“ und „Gezielt üben“. Ab 80 % gesamt ist das Modul **gefestigt** (Abzeichen im Lernpfad, einmalig +10 XP). Gespeichert wird das beste Ergebnis.
- **Deine Lücken** (Seite Wiederholen): Lektionen mit Übungen in Box 1, die dringendsten zuerst. „Gezielt üben“ startet eine Runde nur mit dieser Lektion, schwache Übungen zuerst.
- **Mischtraining** zieht schwache Übungen öfter: Gewicht 3 für Box 1, 2 für Box 2 und für Übungen ohne Karte, sonst 1, und +1 für Lektionen mit Lücken.
- **Theorie jederzeit:** `#/lektion/<id>/theorie` bzw. „Nur Theorie lesen“ auf der Startseite einer Lektion. In Wiederholung und Mischtraining öffnet das Buch-Symbol die Theorie der Lektion der aktuellen Übung, nach einer falschen Antwort auch „Theorie dazu nachlesen“.
- **Vorab-Frage:** Vor der Theorie einer Lektion steht eine Frage zum Nachdenken, ohne Optionen und ohne Bewertung.

Begründung: [ADR 0012](docs/adr/0012-modul-check-und-luecken.md).

Welche Lernprinzipien die App umsetzt, steht in [ADR 0005](docs/adr/0005-lerndidaktik.md), warum es Theorie und Spickzettel gibt in [ADR 0009](docs/adr/0009-theorie-und-spickzettel.md). Warum Embedded, Systemarchitektur und Sicherheit dazugekommen sind und wie das Design aufgebaut ist, steht in [ADR 0008](docs/adr/0008-embedded-architektur-und-neues-design.md).

## Lokal starten

Voraussetzung: Node.js 20 oder neuer.

```bash
npm install
npm run dev        # Entwicklungsserver mit Live-Reload
npm run validate   # alle Lektionen prüfen
npm run lernqualitaet  # Qualitätsregeln und Rate-Quoten messen (siehe „Qualitätsregeln“)
npm test           # Logik-Tests und Lösbarkeit aller Übungen
npm run build      # validieren, Typen prüfen, nach dist/ bauen
npm run preview    # gebaute Version ansehen
```

## Projektstruktur

```
├─ index.html
├─ src/
│  ├─ engine/      Curriculum laden, Sitzungsablauf, Freischaltung
│  ├─ exercises/   ein Modul pro Übungstyp
│  ├─ progress/    XP, Streak, Tagesziel, Abzeichen, Leitner-Boxen, Modul-Check und Lücken, localStorage, Export/Import
│  └─ ui/          Lernpfad, Lektion, Theorie, Modul-Check, Ergebnis, Wiederholen, Spickzettel, Glossar, Profil, Icons, Konfetti
├─ content/
│  ├─ curriculum.json   Reihenfolge von Phasen, Modulen und Lektionen
│  ├─ phase-1 … phase-13 eine JSON-Datei pro Lektion
│  └─ spickzettel/      eine JSON-Datei pro Spickzettel
├─ schema/         lesson.schema.json, spickzettel.schema.json
├─ scripts/      validate-content.mjs, lernqualitaet.mjs (+ -regeln.mjs, .json)
├─ tests/
├─ docs/adr/       Architecture Decision Records
└─ .github/workflows/  validate.yml, deploy.yml
```

## Eine neue Lektion hinzufügen

Eine neue Lektion braucht **keine Code-Änderung**, nur eine JSON-Datei und einen Eintrag im Curriculum.

1. **Datei anlegen:** `content/phase-<N>/p<N>-m<M>-l<L>.json`. Der Dateiname muss der `id` entsprechen.
2. **Im Curriculum eintragen:** In `content/curriculum.json` die id beim passenden Modul unter `lektionen` ergänzen. Steht das Thema unter `geplant`, dort entfernen.
3. **Prüfen:** `npm run validate && npm test`
4. **Ansehen:** `npm run dev`. Unter *Profil → Erkundungsmodus* kannst du jede Lektion direkt öffnen.
5. **Pull Request:** Die CI validiert die Lektion. Ist etwas ungültig, schlägt die Pipeline fehl, und es wird nichts veröffentlicht.

### Minimales Beispiel

```json
{
  "$schema": "../../schema/lesson.schema.json",
  "id": "p2-m1-l1",
  "phase": 2,
  "modul": "2.1 Speicherlayout zur Laufzeit",
  "titel": "Stack und Heap",
  "lernziele": ["Erklären, wann ein Objekt auf dem Stack und wann auf dem Heap liegt"],
  "dauerMinuten": 5,
  "schritte": [
    {
      "typ": "multiple-choice",
      "frage": "Wo liegt `int x = 5;` innerhalb einer Funktion?",
      "optionen": ["Auf dem Stack", "Auf dem Heap", "In `.data`"],
      "korrekt": 0,
      "erklaerung": "Lokale Variablen liegen im Stack Frame der Funktion …",
      "begruendungen": ["Richtig …", "Nur mit `new` …", "Nur globale Variablen …"]
    }
  ],
  "praxis": "Wo begegnet dir das im Alltag? …"
}
```

Mit `"$schema"` bekommst du in VS Code Autovervollständigung und Fehlermarkierungen beim Schreiben.

### Übungstypen

| `typ` | Pflichtfelder | Hinweise |
|---|---|---|
| `erklaerung` | `text` | optional `titel`, `code`, `terminal`, `tabelle`, `diagramm`. Höchstens etwa 120 Wörter |
| `multiple-choice` | `frage`, `optionen` (3–4), `korrekt`, `erklaerung` | `korrekt` ist ein Index oder ein Array (Mehrfachauswahl) |
| `code-lesen` | wie oben plus `code` | 2–5 Optionen, z. B. „kompiliert / Compilerfehler / Linkerfehler“ |
| `terminal-deuten` | wie oben plus `terminal` | `terminal.befehl` und `terminal.ausgabe` (Zeilen) |
| `lueckentext` | `frage`, `text` **oder** `code`, `luecken`, `erklaerung` | Lücken mit `{{?}}` markieren. Mit `auswahl` gibt es Bausteine zum Antippen, sonst Texteingabe |
| `reihenfolge` | `frage`, `elemente` (in **richtiger** Reihenfolge), `erklaerung` | Die App mischt selbst |
| `zuordnen` | `frage`, `paare` (`links`/`rechts`), `erklaerung` | 3–6 Paare. Die App mischt die rechte Spalte |
| `fehler-finden` | `frage`, `code`, `fehlerZeile` (1-basiert), `erklaerung` | |
| `erklaeren` | `frage`, `kernpunkte` (2–4), `musterantwort` | optional `code`, `terminal`, `erklaerung` (Vertiefung nach der Selbstbewertung). Der Lernende schreibt eine eigene Antwort, vergleicht sie mit der Musterantwort und hakt die getroffenen Kernpunkte ab. Richtig, wenn alle abgehakt sind |

Für alle Auswahl-Übungen gilt:

- `begruendungen` hat genau einen Eintrag pro Option und erklärt, warum sie richtig oder falsch ist. Bitte immer angeben.
- Die App mischt die Optionen. Mit `"fest": true` bleibt die Reihenfolge erhalten, z. B. bei „Ja/Nein“ oder Zahlenwerten.

Für `erklaeren` gilt (Hintergrund: [ADR 0011](docs/adr/0011-selbsterklaerung.md)):

- Nach dem **Warum** oder nach einer **Entscheidung** fragen, nicht nach einer Definition. Gut: „Warum ist `default` im `switch` einer Zustandsmaschine gefährlich?“ Schlecht: „Was ist eine Zustandsmaschine?“
- Kernpunkte so formulieren, dass man sie in der eigenen Antwort **eindeutig wiedererkennt**: eine konkrete Aussage pro Punkt, höchstens 15 Wörter, keine „und“-Ketten. Gut: „Ein `default` schaltet die Warnung `-Wswitch` ab.“ Schlecht: „Versteht die Rolle des Compilers.“
- Die Musterantwort enthält jeden Kernpunkt, in 2–5 Sätzen und höchstens 80 Wörtern. Sie ist eine Antwort, wie sie ein guter Lernender schreiben würde, kein Lehrbuchtext.
- Immer einen `hinweis` angeben, der eine Denkrichtung gibt.
- Neue `erklaeren`-Schritte nur **am Ende** von `schritte` anhängen und mit `id`, damit sich keine Leitner-Schlüssel verschieben.

Optionale Felder pro Schritt: `hinweis` (Tipp-Knopf) und `id`. Vergib eine `id`, wenn du Schritte später umsortieren willst: Die Wiederholungs-Boxen merken sich Übungen über `id` oder, ohne `id`, über die Position.

Code steht als Array von Zeilen: `"code": { "sprache": "cpp", "datei": "main.cpp", "zeilen": ["int main() {", "}"], "anmerkungen": [{ "zeile": 1, "text": "…" }] }`. Sprachen: `cpp`, `c`, `bash`, `cmake`, `make`, `yaml`, `groovy`, `json`, `asm`, `starlark`, `python`, `linker`, `text`.

Texte unterstützen `Code`, **fett**, *kursiv*, Aufzählungen mit `- `, nummerierte Listen, Absätze (Leerzeile) und in Erklärungen Codeblöcke mit drei Backticks (ohne Leerzeilen im Block).

### Weitere Felder einer Lektion

| Feld | Zweck |
|---|---|
| `praxis` | Pflicht. Karte „Wo begegnet dir das im Alltag?“ am Ende der Lektion |
| `theorie` | Kurzer Theorieteil vor der ersten Übung, siehe unten |
| `labor` | Aufgabe für den eigenen Rechner: `anleitung`, `befehle`, `beobachtung` |
| `begriffe` | Fachbegriffe mit `englisch` und `erklaerung`. Erscheinen im Glossar |
| `weiterlesen` | Links auf Primärquellen (`titel`, `url`, nur `https`) |

### Theorie vor den Übungen (`theorie`)

Optional. Erscheint nach „Lektion starten“ als eigene Karte mit dem Knopf „Verstanden – zu den Übungen“ und ist während der Sitzung über das Buch-Symbol oben rechts als Dialog erreichbar.

```json
"theorie": {
  "warum": "Welches Problem löst das, woher kommt es? 1–3 Sätze.",
  "kern": "Die Kernidee in Markdown, höchstens etwa 150 Wörter.",
  "code": { "sprache": "cpp", "zeilen": ["enum class Zustand { Aus, Bereit };"] },
  "tabelle": { "kopf": ["Symptom", "Prinzip"], "zeilen": [["…", "…"]] },
  "merksatz": "Ein Satz zum Mitnehmen.",
  "spickzettel": ["architekturmuster"]
}
```

- `code`, `tabelle` und `spickzettel` sind optional. Zusammen sollen `warum`, `kern` und `merksatz` unter 220 Wörtern bleiben, sonst warnt der Validator.
- Die Theorie ist **kein Schritt**. Die Wiederholungs-Boxen merken sich Übungen über ihre Position, deshalb darf Theorie nie als zusätzlicher `erklaerung`-Schritt am Anfang eingefügt werden.
- Die Theorie bereitet die Übungen vor, sagt aber nicht einfach die Lösungen vor. Fragen der Lektion vorher lesen.
- Beim Ergänzen den Block per Textersetzung vor `"schritte"` einfügen, statt die ganze Datei neu zu formatieren.

## Spickzettel

Spickzettel sind Nachschlagekarten unter `content/spickzettel/<id>.json` (Schema: `schema/spickzettel.schema.json`). Die App findet sie automatisch und zeigt sie unter `#/spickzettel`. Einzelne Einträge sind direkt verlinkbar: `#/spickzettel/<id>/<eintrag>`.

```json
{
  "$schema": "../../schema/spickzettel.schema.json",
  "id": "architekturmuster",
  "titel": "Architektur- und Entwurfsmuster in C++",
  "untertitel": "Welches Muster wann passt",
  "phasen": [9, 10, 11],
  "einleitung": "Markdown-Text …",
  "entscheidung": {
    "frage": "Was willst du erreichen?",
    "zeilen": [{ "wenn": "einen Algorithmus austauschbar machen willst", "dann": "Strategy", "eintrag": "strategy" }]
  },
  "eintraege": [{
    "id": "strategy",
    "name": "Strategy",
    "kategorie": "Verhalten",
    "kurz": "Ein austauschbarer Algorithmus hinter einer Schnittstelle.",
    "problem": "Ein `switch` über Verfahren wächst mit jeder Variante.",
    "wann": ["…"],
    "nichtWann": ["…"],
    "code": { "sprache": "cpp", "zeilen": ["…"] },
    "kosten": "Ein indirekter Aufruf pro Anwendung.",
    "verwandt": ["virtual"],
    "lektionen": ["p10-m4-l2"]
  }]
}
```

| Feld | Darstellung |
|---|---|
| `entscheidung` | Tabelle „Wenn du … → dann“. Mit `eintrag` springt der Link zum Eintrag und lässt ihn kurz aufleuchten |
| `kurz`, `problem` | Kurzbeschreibung und „Löst das Problem“ |
| `wann`, `nichtWann` | grüne Box „Einsetzen, wenn …“ und rote Box „Lieber nicht, wenn …“ |
| `kosten` | „Preis:“ – was das Muster an Laufzeit, Speicher oder Komplexität kostet |
| `verwandt`, `lektionen` | Links auf andere Einträge desselben Spickzettels und auf Lektionen |

Aus einer Lektion verweist `theorie.spickzettel` auf passende Spickzettel.

### Was der Validator prüft

Zusätzlich zum Schema prüft `scripts/validate-content.mjs`:

- Dateiname = `id`, Ordner = Phase, Lektion steht im Curriculum und umgekehrt
- mindestens die Hälfte der Schritte sind Übungen
- `korrekt` und `fehlerZeile` zeigen auf existierende Optionen bzw. Zeilen, `begruendungen` passt zur Anzahl Optionen
- Anzahl `{{?}}` entspricht der Anzahl `luecken`, jede Lösung kommt in `auswahl` vor
- `erklaeren`: jeder Kernpunkt höchstens 15 Wörter, Musterantwort höchstens 80 Wörter
- kein „ß“ (Schweizer Rechtschreibung)
- `theorie`: Tabellenzeilen passen zum Kopf, `theorie.spickzettel` existiert, Warnung ab 220 Wörtern
- Spickzettel: Schema, Dateiname = `id`, eindeutige Eintrag-ids, `verwandt`, `entscheidung.eintrag` und `lektionen` zeigen auf Existierendes, kein „ß“
- Qualitätsregeln (siehe unten): Verstösse in strikten Phasen sind Fehler, sonst eine Warnzeile pro Phase

`tests/inhalte.test.ts` löst zusätzlich jede Übung mit der hinterlegten Lösung.

### Qualitätsregeln

Damit Übungen Verständnis prüfen und sich nicht durch Rate-Muster lösen lassen, misst `npm run lernqualitaet` jede Lektion an diesen Regeln (Logik in `scripts/lernqualitaet-regeln.mjs`, Begründung in [ADR 0013](docs/adr/0013-messbare-qualitaetsregeln.md)):

| Kennung | Regel |
|---|---|
| `Q-LAENGE` | Einfachauswahl: Die richtige Option ist höchstens 1,4-mal so lang wie die falschen im Schnitt (Zeichen ohne Markdown) |
| `Q-LAENGE-LEKTION` | Die richtige Option ist höchstens in der Hälfte der Einfachauswahl-Übungen einer Lektion die (eindeutig) längste; gilt ab zwei solchen Übungen |
| `Q-FEST` | Mindestens zwei Übungen mit `fest: true` in einer Lektion haben nicht alle dieselbe richtige Position; phasenweit höchstens 50 % mit `korrekt: 0` |
| `Q-BEGRUENDUNG` | Die Begründung jeder richtigen Option hat mindestens 8 Wörter und ist nicht nur „Richtig.“ |
| `Q-THEORIE` | Die Lektion hat `theorie` |
| `Q-TIPP` | `code-lesen`, `fehler-finden`, `lueckentext` und `erklaeren` haben einen `hinweis` |
| `Q-ERKLAEREN` | Die Lektion hat mindestens eine Übung vom Typ `erklaeren` (übersprungen, solange das Schema den Typ nicht kennt) |
| `Q-BAUSTEINE` | Lückentexte mit `auswahl` haben mindestens einen Baustein mehr als Lücken |

```bash
npm run lernqualitaet                         # Übersicht über alle Phasen, Verstösse pro Lektion, Rate-Quoten
npm run lernqualitaet -- --phase 3            # nur Phase 3
npm run lernqualitaet -- --json bericht.json  # Bericht zusätzlich als JSON
npm run lernqualitaet -- --strikt             # Exit-Code 1 bei Verstössen in strikten Phasen
```

Die Rate-Quoten zeigen, wie viele Einfachauswahl-Übungen man mit reinen Rate-Strategien lösen würde („immer die längste Option“, „bei `fest` immer A“, Zufall). Ziel: „längste Option“ höchstens 10 Prozentpunkte über Zufall.

Schwellen, Strikt-Liste und Ausnahmen stehen in `scripts/lernqualitaet.json`:

```json
{
  "laengeFaktor": 1.4,
  "begruendungMinWoerter": 8,
  "strikt": [3],
  "ausnahmen": [{ "lektion": "p1-m1-l1", "schritt": 3, "regel": "Q-FEST", "grund": "Zahlenwerte, natürliche Reihenfolge" }]
}
```

**Eine Phase scharf schalten (Ratsche):** Ist eine Phase überarbeitet und meldet `npm run lernqualitaet -- --phase N` keine Verstösse mehr, die Nummer in `strikt` eintragen. Ab dann ist jeder neue Verstoss in dieser Phase ein Fehler in `npm run validate` und damit in der CI. Eine Phase wird nicht wieder aus `strikt` entfernt.

**Ausnahmen** nur für fachlich begründete Fälle, immer mit `grund`. `schritt` ist die Schrittnummer ab 1 (wie im Bericht); ohne `schritt` gilt die Ausnahme für die ganze Lektion. Der Bericht listet alle Ausnahmen separat und markiert solche, die nicht mehr greifen.

### Inhaltliche Richtlinien

- Deutsch in Schweizer Rechtschreibung (`ss` statt `ß`). Fachbegriffe beim ersten Auftreten erklären, englischer Originalbegriff in Klammern.
- Wo es passt, mit einer Frage beginnen und erst danach erklären.
- Falsche Optionen müssen plausibel sein, keine offensichtlich absurden Antworten.
- Code-Beispiele kurz halten und mit `anmerkungen` Zeile für Zeile erklären.
- Normen und Bücher in eigenen Worten erklären, nicht zitieren. Bei unsicheren Aussagen gegen die Primärquelle prüfen und sie unter `weiterlesen` verlinken.
- Konkrete Ausgaben (Compiler, `nm`, `objdump`) wenn möglich mit echten Werkzeugen erzeugen, nicht erfinden.

## Deployment

Die App läuft auf GitHub Pages:

1. In den Repository-Einstellungen unter **Settings → Pages → Build and deployment** als Quelle **GitHub Actions** wählen.
2. Auf `main` pushen. `validate.yml` prüft Inhalte, Typen und Tests und baut die App. War das erfolgreich, veröffentlicht `deploy.yml` den geprüften Commit.

Ein Pull Request mit einer ungültigen Lektion lässt *Validate* fehlschlagen, und *Deploy* läuft nicht.

## Weiterentwicklung

Prüfbericht zur Lernqualität und Arbeitsaufträge für die nächste Ausbaustufe: [docs/lernqualitaet/](docs/lernqualitaet/README.md).

## Architektur-Entscheidungen

Siehe [docs/adr/](docs/adr/README.md).
