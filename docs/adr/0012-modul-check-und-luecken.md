# 0012 – Modul-Check und Lückenübersicht

- Status: Angenommen
- Datum: 2026-12-12
- Ergänzt: [0005](0005-lerndidaktik.md), [0009](0009-theorie-und-spickzettel.md), [0010](0010-wiederholung-aller-uebungen.md)

## Kontext

Wissen bleibt in einzelnen Lektionen stecken (Befund B9 in [docs/lernqualitaet](../lernqualitaet/README.md)): Niemand prüft am Ende eines Moduls, ob die Teile zusammen verstanden sind, und der Lernende sieht nicht, wo seine Lücken sind. Die Theorie war nur beim Starten einer Lektion erreichbar (B10). Das Mischtraining zog alle Übungen gleich wahrscheinlich, auch solche, die längst sitzen.

Forschung ([forschung.md](../lernqualitaet/forschung.md)): Abruf-Üben und verteiltes Üben haben hohe Nützlichkeit, Interleaving mittlere (Dunlosky et al., 2013). Eine Frage vor dem Lernstoff verbessert das Lernen, auch wenn man sie falsch beantwortet (Pretesting, Richland et al., 2009).

## Entscheidung

### 1. Theorie jederzeit

- Route `#/lektion/<id>/theorie`: ganze Seite mit `theorieInhalt`, „Zur Lektion“ und „Lektion starten“ (startet die Sitzung direkt, ohne die Theorie ein zweites Mal zu zeigen). Gesperrte Lektionen bleiben gesperrt.
- Auf der Startseite einer Lektion mit Theorie der Textlink „Nur Theorie lesen“.
- `SitzungsElement.theorie` öffnet die Theorie der Herkunftslektion des **aktuellen** Schritts. Wiederholung, Mischtraining und „Gezielt üben“ setzen es pro Element; der Buch-Knopf wird pro Schritt ein- oder ausgeblendet. In Lektionen gilt weiter `SitzungsOptionen.theorie`.
- Nach einer **falschen** Antwort erscheint direkt unter der Überschrift „Theorie dazu nachlesen“ (öffnet den Dialog). Er steht oben, weil das Feedback auf dem Handy sonst unter den Begründungen verschwindet. Nach dem Schliessen kehrt der Fokus auf den auslösenden Knopf zurück.

### 2. Vorab-Frage (ergänzt ADR 0009)

Die Theorieseite **vor** einer Sitzung zeigt ganz oben „Denk kurz darüber nach“ mit einer Frage, ohne Optionen und ohne Bewertung, und dem Hinweis, dass die Antwort gleich folgt. Nicht im Dialog und nicht auf der Route `…/theorie` (dort liest man meist nach, statt neu einzusteigen).

**Abweichung vom Auftrag:** Der Auftrag nannte „die Frage der ersten Übung“. Viele erste Übungen sind ohne ihren Rest sinnlos („Bringe in die richtige Reihenfolge.“, „Was gibt dieser Code aus?“). `vorabFrage()` nimmt deshalb die **erste** Übung vom Typ `multiple-choice` oder `erklaeren` ohne `code` und ohne `terminal`. Gibt es keine, entfällt der Kasten.

### 3. Modul-Check

- Erscheint im Lernpfad als letzter Knoten eines Moduls (Pokal, eckiger Kreis in Gold), sobald **alle vorhandenen** Lektionen des Moduls abgeschlossen sind. Der Erkundungsmodus allein reicht nicht.
- Auswahl (`modulCheckAuswahl()` in `src/progress/modulcheck.ts`): höchstens 10 Übungen, ohne Erklärschritte. Vorrang: alle `erklaeren`-Übungen, dann Übungen mit Karte in Box 1, dann der Rest. Innerhalb einer Stufe wird jeweils aus der Lektion gezogen, die bisher am wenigsten vorkommt; so hat das Ergebnis pro Lektion eine Grundlage. Danach `verschraenken()` aus ADR 0010: möglichst nie zwei aus derselben Lektion hintereinander.
- „Schon einmal falsch oder eher geraten“ wird über **Box 1** erkannt. Die App speichert keine Antwort-Historie; falsch und geraten führen nach ADR 0010 beide in Box 1. Eine Übung, die danach wieder aufgestiegen ist, gilt nicht mehr als schwach. Das ist gewollt.
- Es ist eine Prüfung: kein Buch-Knopf, kein Theorie-Link im Feedback, keine zweite Chance (`maxWiederholungen: 0`). Im Ergebnis gibt es Balken pro Lektion; Lektionen unter 80 % bekommen „Theorie lesen“ (falls vorhanden) und „Gezielt üben“.
- Antworten werden wie im Mischtraining mit `antwortenEinplanen()` verbucht. Die Leitner-Regeln bleiben unverändert.
- Gespeichert wird das beste Ergebnis: `Fortschritt.modulChecks[modulId] = { beste, am, durchgaenge }`. Das Feld fehlt in älteren Ständen; `normalisieren()` setzt dann `{}` und verwirft ungültige Einträge. Kein Versionssprung, Version bleibt 3 (getestet).
- Ab 80 % (`GEFESTIGT_AB`) gilt das Modul als **gefestigt**: Abzeichen am Modultitel und goldener Knoten. Die 80 % sind unsere Faustregel, kein Wert aus der Forschung; sie entsprechen der Schwelle, ab der das Ergebnis heute schon Konfetti zeigt.

### 4. XP

Wie ein Mischtraining (1 XP pro richtiger Antwort + 3 XP Abschluss) und **einmalig 10 XP** (`XP_MODUL_GEFESTIGT`), wenn ein Modul zum ersten Mal gefestigt ist. 10 XP entsprechen dem ersten Abschluss einer Lektion: Ein Check ist etwa so aufwendig wie eine Lektion. Einmalig, damit sich das Wiederholen des Checks nicht als XP-Quelle lohnt. Wer erneut prüft, bekommt die normalen Training-XP.

### 5. Lückenübersicht

Abschnitt „Deine Lücken“ auf **Wiederholen**: Lektionen mit mindestens einer Karte in Box 1, sortiert nach Anzahl in Box 1, dann Anteil in Box 1, dann Anzahl in Box 2 (`lueckenListe()`). Angezeigt: Titel, Übungen in Box 1, in Box 2 und heute fällig. Die Anzahl „eher geraten in den letzten 14 Tagen“ aus dem Auftrag ist nicht möglich, weil ADR 0010 sie nicht speichert; Box 1 deckt falsch und geraten ab. Höchstens 8 Einträge sichtbar, der Rest in einem `<details>`. Leer-Zustand mit positivem Text.

„Gezielt üben“ (`#/ueben/<lektions-id>`): bis zu 10 Übungen der Lektion, schwache zuerst (niedrige Box, dann früher fällig). Verbucht wie ein Mischtraining.

### 6. Mischtraining gewichtet

`trainingsAuswahl()`: gewichtete Stichprobe ohne Zurücklegen (Efraimidis-Spirakis). Gewicht Box 1 → 3, Box 2 → 2, sonst 1 (auch ohne Karte und in der Kontroll-Box), **+1** für Übungen aus Lektionen mit Lücken. So kommen schwache Übungen und verwandte Übungen derselben Lektion öfter, aber jede bleibt möglich. Weiterhin über Module gemischt und verschränkt.

### 7. Keine Selbsteinschätzung bei „Erklären“

Nach einer richtig beantworteten `erklaeren`-Übung fragte die App zusätzlich „Sicher gewusst / Eher geraten“. Die Kernpunkt-Checkliste ist aber schon eine Selbstbewertung (ADR 0011): Richtig ist die Übung nur, wenn man **alle** Kernpunkte als getroffen abhakt. Eine zweite Frage danach ist doppelt, kostet einen Schritt und lädt zu widersprüchlichen Angaben ein („alles getroffen, aber geraten“). Raten ist bei freier Formulierung zudem kaum möglich. Deshalb wird S/G bei `erklaeren` ausgeblendet, und eine richtige Antwort zählt als „sicher“ (Box 2 nach ADR 0010). Wer unsicher ist, lässt einen Kernpunkt offen oder wählt „Ich weiss es nicht“.

## Konsequenzen

- Jedes Modul hat einen Abschluss, der Lektionen verbindet; die Lücken sind sichtbar und mit zwei Klicks gezielt übbar.
- Module mit vielen Erklären-Übungen ergeben einen Check, der fast nur aus Schreibaufgaben besteht (eine pro Lektion, bis zu 10). Das ist aufwendig, besonders auf dem Handy, aber genau der Abruf, den der Check prüfen soll. Falls das abschreckt, lässt sich die Zahl der Erklären-Übungen pro Check begrenzen.
- „Gefestigt“ hängt am besten Ergebnis und verfällt nicht. Ob ein Modul Wochen später noch sitzt, zeigen die Leitner-Boxen, nicht das Abzeichen.
- Die Lückenübersicht kennt nur den aktuellen Stand der Boxen, keine Verläufe.
- **Verworfen:** eine eigene Antwort-Historie für „geraten in den letzten 14 Tagen“ (neues Speicherformat und Migration für eine Zahl, die Box 1 schon ungefähr liefert); Modul-Check im Erkundungsmodus ohne Abschluss (der Check soll Gelerntes prüfen, nicht Neues); XP-Bonus bei jedem bestandenen Check (lädt zum Farmen ein).
