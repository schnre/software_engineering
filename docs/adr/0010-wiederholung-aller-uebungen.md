# 0010 – Verteiltes Wiederholen aller Übungen mit Selbsteinschätzung

- Status: Angenommen, „Jede Übung kommt in die Boxen“ und die Reihenfolge „zuerst niedrige Boxen“ ersetzt durch [0014](0014-wiederholung-entlasten.md)
- Datum: 2026-12-11
- Ergänzt: [0005](0005-lerndidaktik.md) (Leitner-System)

## Kontext

Bis hier kamen nur **falsch** beantwortete Übungen in die Leitner-Boxen (Befund B5 in [docs/lernqualitaet/README.md](../lernqualitaet/README.md)). Wer richtig geraten oder etwas nur kurz gewusst hatte, sah die Übung nie wieder. Die Wiederholung zeigte ausserdem immer dieselbe Darstellung, Lückentexte immer mit Bausteinen, also reines Wiedererkennen (B4, B6).

Die Forschung (Belege und Grenzen in [docs/lernqualitaet/forschung.md](../lernqualitaet/forschung.md)):

- Verteiltes Üben (distributed practice) und Abruf-Üben (practice testing) sind die beiden Techniken mit „hoher Nützlichkeit“ (Dunlosky et al., 2013). Der günstigste Abstand wächst mit der gewünschten Behaltensdauer (Cepeda et al., 2006).
- Wachsende Abstände helfen kurzfristig, langfristig sind sie etwa gleich gut wie gleiche Abstände (Karpicke & Roediger, 2007; Kang et al., 2014). Entscheidend ist, *dass* verteilt wiederholt wird.
- Freier Abruf (recall) festigt mehr als Wiedererkennen (recognition) (Rowland, 2014; Karpicke, 2025).
- Fehler, die man mit hoher Sicherheit begeht, werden nach Feedback besonders gut korrigiert (Hypercorrection, Butterfield & Metcalfe, 2001). Selbsteinschätzung macht die eigene Unsicherheit sichtbar.

## Entscheidung

### Selbsteinschätzung

Nach einer **richtigen** Antwort im ersten Versuch zeigt das Feedback „Sicher gewusst“ (vorausgewählt, Taste `S`) und „Eher geraten“ (Taste `G`). Bei falschen Antworten, bei der zweiten Chance am Ende einer Lektion und bei Erklärschritten wird nicht gefragt. `Antwort` hat dafür das Feld `sicher`. Die XP bleiben unverändert: richtig ist richtig. Nur die Planung nutzt `sicher`.

**Begründete Annahme, kein Forschungsergebnis:** Dass „richtig, aber eher geraten“ für die Planung wie falsch behandelt wird, ist plausibel (geratenes Wissen ist nicht abrufbar und sollte bald wiederkommen), aber nicht direkt untersucht. Wir wählen die vorsichtige Variante: lieber eine Wiederholung zu viel als eine Lücke, die unbemerkt bleibt.

### Jede Übung kommt in die Boxen

In Lektionen, im Mischtraining und im künftigen Modul-Check gilt pro Übung (`einplanen()` in `src/progress/leitner.ts`):

| Ergebnis | Neue Karte |
|---|---|
| falsch | Box 1, fällig heute |
| richtig, aber „eher geraten“ | Box 1, fällig morgen |
| richtig und „sicher“ | Box 2, fällig in 3 Tagen |

Hat die Übung schon eine Karte, stuft eine schlechtere Antwort sie herunter (niedrigere Box oder frühere Fälligkeit). Eine bessere Antwort zieht nicht vor: Box und Fälligkeit bleiben. Sonst könnte man die Leitner-Abstände umgehen, indem man eine Lektion nochmals durcharbeitet.

In der Leitner-Wiederholung selbst steigt eine Karte nur bei „richtig und sicher“ eine Box auf. Falsch oder geraten: zurück in Box 1, fällig morgen.

### Abstände

`INTERVALLE` in `src/progress/leitner.ts` ist die einzige Stelle: Box 1 → 1 Tag, Box 2 → 3, Box 3 → 7, Box 4 → 16, Box 5 → 35 Tage (vorher 1, 2, 4, 8, 16). Das ist eine **Heuristik**, kein bewiesenes Optimum. Die längeren Abstände zielen auf Behalten über Monate.

### Gemeisterte Karten: Box 6 statt Löschen

Eine Karte in Box 5, die richtig und sicher beantwortet wird, kommt in **Box 6** (`KONTROLL_BOX`) und ist in 90 Tagen wieder fällig. Wird sie bei der Kontrolle sicher gewusst, bleibt sie in Box 6 mit neuer Kontrolle in 90 Tagen; sonst fällt sie in Box 1.

Wir haben eine eigene Box statt eines zusätzlichen Datumsfelds gewählt, weil damit Fälligkeit, Sortierung und Normalisierung unverändert für alle Karten funktionieren. Die Anzeige zeigt die Boxen 1–5 und daneben „Gemeistert“.

Der Zähler `Fortschritt.gemeistert` (Abzeichen „Langzeitgedächtnis“) zählt jede Übung nur einmal: Die Karte bekommt beim ersten Meistern `gemeistert: true`, und dieses Merkmal bleibt auch nach einem Rückfall erhalten.

### Schwierigere Wiederholung

- Ab Box 3 erscheinen Lückentexte in der Leitner-Wiederholung **ohne Bausteine**: Eingabefelder statt Antippen. `uebungErzeugen(schritt, aenderung, { ohneBausteine })` gibt die Option an den Renderer weiter; `SitzungsElement.schwer` steuert sie. Ausgewertet wird gegen `loesungen` (bei Fliesstext ohne Gross-/Kleinschreibung, bei Code exakt).
- Pro Sitzung höchstens 12 Übungen, mit dem Hinweis „Danach noch N fällig“. Reihenfolge: zuerst niedrige Boxen, innerhalb einer Box gemischt, und möglichst nie zwei Übungen derselben Lektion direkt hintereinander (Interleaving, `sitzungsAuswahl()` und `verschraenken()`).

### Migration auf Version 3

`Fortschritt.version` ist jetzt 3. `normalisieren()` liest Version 1, 2 und 3; beim Laden aus dem `localStorage` und beim Import bekommt es den Lernpfad als `MigrationsKontext`:

- Bestehende Karten behalten Box und Datum.
- Für jede abgeschlossene Lektion bekommen alle Übungen ohne Karte eine Karte in Box 2.
- Damit nicht am ersten Tag hunderte fällig sind, werden die Fälligkeiten verteilt: höchstens 15 neue Karten pro Tag ab morgen, in der Reihenfolge des Lernpfads.
- Ein migrierter Speicherstand wird sofort zurückgeschrieben, damit die Verteilung bei einem späteren Neuladen nicht neu beginnt.

## Konsequenzen

- Die Wiederholung wird deutlich voller. Die Obergrenze von 12 pro Runde und die verteilte Migration halten die einzelne Sitzung kurz; wer viele Lektionen abgeschlossen hat, hat in den ersten Wochen nach dem Update täglich Wiederholungen.
- Vor Version 3 wurden gemeisterte Karten gelöscht. Diese Übungen sind nicht mehr von nie falsch beantworteten zu unterscheiden und kommen nach der Migration wieder in Box 2. Der Zähler `gemeistert` bleibt erhalten.
- Lückentexte ohne Bausteine akzeptieren nur die Schreibweisen in `loesungen`. Wo Bausteine bisher die Schreibweise vorgaben, braucht es eventuell weitere zulässige Varianten (Aufgabe für die Inhalts-Agents).
- Ehrlichkeit lässt sich nicht erzwingen: Wer immer „Sicher gewusst“ wählt, bekommt die alte Planung mit längeren Abständen. Die Abfrage kostet einen Tastendruck und ist vorausgewählt, damit sie den Fluss nicht stört.
- Verworfen: „Geraten“ mit weniger XP bestrafen. Das würde dazu verleiten, immer „sicher“ zu wählen, und damit die Planung verschlechtern.
