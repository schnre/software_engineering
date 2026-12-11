# Auftrag 3: Neuer Übungstyp „Erklären“ (Selbsterklärung)

- Welle: 1 (parallel zu Auftrag 1 und 2)
- Branch: `lernqualitaet/03-erklaeren`
- ADR: 0011
- Vorher lesen: [README.md](README.md), `src/exercises/` (vor allem `typen.ts`, `index.ts`, `lueckentext.ts`), `src/types.ts`, `schema/lesson.schema.json`, `scripts/validate-content.mjs`, `tests/inhalte.test.ts`, `tests/app.test.ts`

## Warum

Alle 913 Übungen prüfen heute **Wiedererkennen** (B4). Wer eine Option als richtig erkennt, kann sie noch lange nicht erklären. Am stärksten fördern Verstehen das **Erklären in eigenen Worten** (self-explanation) und das **Selbst-Erzeugen** einer Antwort (generation effect). Ohne Backend und ohne KI geht das mit einer Musterantwort und einer Checkliste, an der sich der Lernende selbst misst.

## Was zu tun ist

### 1. Datenmodell

Neuer Schritttyp `erklaeren` in `schema/lesson.schema.json` und `src/types.ts`:

```json
{
  "typ": "erklaeren",
  "id": "warum-noexcept",
  "frage": "Warum verschiebt `std::vector` beim Wachsen nur, wenn der Move-Konstruktor `noexcept` ist?",
  "code": { "sprache": "cpp", "zeilen": ["…"] },
  "kernpunkte": [
    "Beim Wachsen gilt die starke Ausnahmegarantie",
    "Ein werfender Move würde den alten Zustand zerstören",
    "Ohne `noexcept` wird deshalb kopiert"
  ],
  "musterantwort": "Markdown-Text, 2–5 Sätze",
  "erklaerung": "Optional: Vertiefung nach der Selbstbewertung",
  "hinweis": "Was verspricht `push_back`, wenn etwas schiefgeht?"
}
```

- Pflicht: `typ`, `frage`, `kernpunkte` (2–4 Einträge), `musterantwort`. Optional: `id`, `code`, `terminal`, `erklaerung`, `hinweis`.
- `erklaeren` zählt als Übung (für die Regel „mindestens die Hälfte“ und für Leitner).
- Validator: 2–4 Kernpunkte, jeder höchstens etwa 15 Wörter; Musterantwort höchstens etwa 80 Wörter; Anmerkungen im Code wie bei anderen Typen.

### 2. Ablauf in der Übung (`src/exercises/erklaeren.ts`)

1. Frage (und Code) wie bei anderen Typen. Darunter ein mehrzeiliges Textfeld „Erkläre in eigenen Worten …“ mit Zeichenzähler. Darunter ein Textknopf **„Ich weiss es nicht“**.
2. Knopf **„Mit Musterantwort vergleichen“**, aktiv ab etwa 15 Zeichen. Nach dem Klick wird das Textfeld schreibgeschützt (die eigene Antwort bleibt sichtbar), darunter erscheinen die Musterantwort und die Kernpunkte als **Checkliste**: „Was davon steckt in deiner Antwort?“
3. Der Lernende hakt die enthaltenen Kernpunkte ab. Danach ist der Hauptknopf „Prüfen“ aktiv.
4. Auswertung: richtig, wenn **alle** Kernpunkte abgehakt sind. Das Feedback nennt die fehlenden Kernpunkte und zeigt `erklaerung`, falls vorhanden.
5. „Ich weiss es nicht“: zeigt Musterantwort und Kernpunkte sofort, Übung gilt als falsch und kommt damit in die Wiederholung. Ehrlichkeit soll sich nicht schlecht anfühlen: freundlicher Text („Gut, dass du es markierst – sie kommt morgen wieder“).

- Alles innerhalb des Übungs-Renderers: `bereit()` wird erst nach dem Abhaken wahr, `pruefen()` liefert das Ergebnis. **`src/ui/sitzung.ts` nicht ändern** (das bearbeitet Auftrag 2).
- Tastatur: Tab-Reihenfolge logisch, Checkboxen mit Leertaste, Enter im Textfeld macht einen Zeilenumbruch und prüft nicht. Achtung: Die Sitzung reagiert global auf Enter. Prüfe, dass Enter im `<textarea>` nicht „Prüfen“ auslöst (dafür ggf. in `taste()`/Fokus-Logik der Übung sorgen; die Sitzung ignoriert Enter heute nur für Buttons, Links und `summary`). Wenn das ohne Änderung in `sitzung.ts` nicht geht, die kleinstmögliche Änderung dort machen und im PR erwähnen.
- Die eingegebene Antwort wird **nicht** gespeichert.
- In `src/exercises/index.ts` nur den Eintrag in der Zuordnung Typ → Renderer und `TYP_NAMEN` ergänzen („Erklären“). Auftrag 2 ändert in derselben Datei die Signatur von `uebungErzeugen`; bei Konflikten beide Änderungen behalten.

### 3. Darstellung

- Textfeld im Stil von `.suchfeld`, mindestens 4 Zeilen, wächst mit.
- Musterantwort in einer Karte mit dem Akzent der Phase (`--phase-hell`), Kernpunkte als Checkliste mit grossen Trefferflächen (mindestens 44 px).
- Heller und dunkler Modus, Handy ab 360 px.

### 4. Beispiele

Hänge in drei Lektionen je **eine** `erklaeren`-Übung am Ende von `schritte` an (mit `id`, Edit per Textersetzung):

- `p10-m1-l1` SOLID: „Erkläre an einem Beispiel, warum ein `switch` über Typen an vielen Stellen das Open/Closed-Prinzip verletzt.“
- `p10-m4-l1` State Machine: „Warum ist `default` im `switch` einer Zustandsmaschine gefährlich?“
- `p10-m5-l1` Polymorphie: „Du sollst einen Regler für drei bekannte Sensortypen bauen, der ohne Heap auskommen muss. Welche Form der Polymorphie wählst du, und warum nicht die anderen?“

Prüfe, dass die Lektionen höchstens 10 Schritte haben.

### 5. Tests

- `tests/inhalte.test.ts`: Lösbarkeit für `erklaeren` (alle Kernpunkte abhaken ergibt richtig).
- Eigener Test für den Renderer: Knopf erst ab 15 Zeichen aktiv, `bereit()` erst nach dem Vergleichen, „Ich weiss es nicht“ ergibt falsch, fehlende Kernpunkte im Feedback, Enter im Textfeld prüft nicht.
- `tests/app.test.ts`: Hilfsfunktion `beantworten` um den neuen Typ erweitern.

### 6. Doku

- README: Zeile in der Tabelle „Übungstypen“ plus Schreibhinweise: Frage nach dem *Warum* oder nach einer Entscheidung, nicht nach einer Definition; Kernpunkte so formulieren, dass man sie in der eigenen Antwort eindeutig wiedererkennt.
- ADR 0011 „Selbsterklärung mit Musterantwort und Selbstbewertung“, inklusive verworfener Alternativen (Stichwort-Abgleich, KI-Bewertung).

## Abnahme

- Die drei Beispiel-Übungen funktionieren in der Lektion und in der Wiederholung, mit Maus, Touch und Tastatur.
- Alle Prüfungen grün.
