# Auftrag 2: Wiederholung für alles und Selbsteinschätzung

- Welle: 1 (parallel zu Auftrag 1 und 3)
- Branch: `lernqualitaet/02-wiederholung`
- ADR: 0010
- Vorher lesen: [README.md](README.md), `src/progress/leitner.ts`, `src/progress/aktionen.ts`, `src/progress/zustand.ts`, `src/ui/sitzung.ts`, `src/ui/wiederholen.ts`, `src/exercises/lueckentext.ts`, `tests/fortschritt.test.ts`, `tests/app.test.ts`

## Warum

Heute landen nur **falsch** beantwortete Übungen in den Leitner-Boxen (B5). Wer richtig geraten hat oder etwas nur kurz wusste, sieht die Übung nie wieder und vergisst sie. Ausserdem fragt die Wiederholung immer gleich ab, Lückentexte immer mit Bausteinen (B4, B6). Verteiltes Wiederholen wirkt aber gerade bei dem, was man *glaubt* zu können.

## Was zu tun ist

### 1. Selbsteinschätzung nach richtigen Antworten

- Nach „Prüfen“ einer **richtigen** Antwort zeigt das Feedback zwei kleine Knöpfe: **„Sicher gewusst“** (vorausgewählt) und **„Eher geraten“**. Tastatur: `S` und `G`. Enter/„Weiter“ übernimmt die aktuelle Wahl.
- Bei falschen Antworten keine Abfrage (gilt als nicht gewusst).
- Bei Übungen ohne Interaktion (`erklaerung`) keine Abfrage.
- `Antwort` in `src/progress/aktionen.ts` bekommt `sicher: boolean`. XP bleiben wie heute (richtig ist richtig), die Planung der Wiederholung nutzt `sicher`.

### 2. Jede Übung kommt in die Boxen

Beim Abschluss einer Lektion, im Mischtraining und im Modul-Check (Auftrag 5) gilt pro Übung:

| Ergebnis | Neue Karte |
|---|---|
| falsch | Box 1, fällig heute (wie bisher) |
| richtig, aber „eher geraten“ | Box 1, fällig morgen |
| richtig und „sicher“ | Box 2, fällig in 3 Tagen |

Hat die Übung schon eine Karte, wird sie bei einer schlechteren Antwort heruntergestuft, bei einer besseren **nicht** vorgezogen (die Box bleibt, das Fälligkeitsdatum auch). In der Leitner-Wiederholung selbst: „eher geraten“ zählt wie falsch.

### 3. Abstände für das Langzeitgedächtnis

- Neue Abstände: Box 1 → 1 Tag, Box 2 → 3, Box 3 → 7, Box 4 → 16, Box 5 → 35 Tage. Das ist eine Heuristik: Langfristig sind wachsende und gleiche Abstände ähnlich wirksam; entscheidend ist, *dass* verteilt wiederholt wird ([forschung.md](forschung.md)). Die Werte als Konstanten an einer Stelle halten.
- Eine Karte in Box 5, die richtig und sicher beantwortet wird, gilt als **gemeistert**, wird aber nicht gelöscht: Sie bekommt ein Kontrolldatum in 90 Tagen (eigenes Feld oder Box 6, deine Entscheidung im ADR). Wird sie dann falsch beantwortet, fällt sie in Box 1. Die Zahl „gemeistert“ im Profil bleibt korrekt.
- Pro Wiederholungssitzung weiterhin höchstens 12 Übungen, mit dem Hinweis „noch N fällig“. Reihenfolge: zuerst niedrige Boxen, innerhalb davon gemischt, nicht zwei Übungen derselben Lektion direkt hintereinander, wenn es sich vermeiden lässt (Interleaving).

### 4. Schwierigere Wiederholung: Lückentext ohne Bausteine

- `uebungErzeugen` in `src/exercises/index.ts` bekommt einen dritten, optionalen Parameter `optionen?: { ohneBausteine?: boolean }` und gibt ihn an den Lückentext weiter. **Hinweis:** Auftrag 3 ergänzt in derselben Datei nur einen Eintrag in der Zuordnung Typ → Renderer. Bei Merge-Konflikten beide Änderungen behalten.
- In der Leitner-Wiederholung werden Lückentexte ab **Box 3** ohne Bausteine gezeigt: Eingabefeld statt Antippen. Die Auswertung nutzt `loesungen` (bereits vorhanden). Auf dem Handy: passende Tastatur (`autocapitalize="off"`, `spellcheck="false"`, `autocomplete="off"`).
- `SitzungsElement` bekommt dafür ein optionales Feld (z. B. `schwer?: boolean`).

### 5. Bestehenden Fortschritt migrieren

- `Fortschritt.version` wird 3. `normalisieren` liest Version 1, 2 und 3; Export und Import funktionieren mit allen.
- Für jede bereits abgeschlossene Lektion bekommen alle Übungen ohne Karte eine Karte in Box 2. Damit nicht am ersten Tag hunderte fällig sind, die Fälligkeit **verteilen**: höchstens 15 neue Karten pro Tag ab morgen, in der Reihenfolge des Lernpfads.
- Bestehende Karten behalten Box und Datum.

### 6. Anzeige

- Wiederholen-Seite: Text anpassen („Jede Übung kommt in die Boxen …“), Box-Abstände aus den neuen Werten.
- Ergebnis einer Lektion: kurze Zeile „N Übungen eingeplant, davon M morgen wieder“ (einfach, ohne neue Ansicht).

### 7. Tests

- `tests/fortschritt.test.ts`: Tabelle aus Abschnitt 2, Herabstufung, kein Vorziehen, Abstände, Kontrolle nach 90 Tagen, Migration von Version 2 mit Verteilung, Import alter Exporte.
- `tests/app.test.ts`: Selbsteinschätzung in der Lektion (eine Antwort „eher geraten“ → Karte Box 1 morgen); Wiederholung mit Lückentext ab Box 3 ohne Bausteine. Bestehende Tests anpassen, wo sie das alte Verhalten prüfen (z. B. „nur die falsche Übung ist im Leitner“).

### 8. Doku

- README: Lernmechaniken aktualisieren.
- ADR 0010 „Verteiltes Wiederholen aller Übungen mit Selbsteinschätzung“ (ergänzt ADR 0005). Mit Belegen aus [forschung.md](forschung.md); dass „richtig geraten“ wie falsch geplant wird, als begründete Annahme kennzeichnen, nicht als Forschungsergebnis.

## Nicht tun

- Keine Inhalte ändern.
- Keinen eigenen neuen Übungstyp bauen (das ist Auftrag 3).

## Abnahme

- Nach einer Lektion mit 5 Übungen (1 falsch, 1 geraten, 3 sicher) gibt es genau 5 Karten in den erwarteten Boxen.
- Ein alter Export (Version 2) lässt sich importieren; die Fälligkeiten sind verteilt.
- Alle Prüfungen grün, im Browser auf Handy-Grösse und im Dark Mode angesehen.
