# Auftrag 5: Modul-Check, Lückenübersicht und Theorie jederzeit

- Welle: 2 (Start, wenn Auftrag 2 und 3 auf `main` sind; parallel zu den Inhalts-Agents)
- Branch: `lernqualitaet/05-modulcheck`
- ADR: 0012
- Vorher lesen: [README.md](README.md), `src/ui/pfad.ts`, `src/ui/lektion.ts`, `src/ui/theorie.ts`, `src/ui/wiederholen.ts`, `src/ui/profil.ts`, `src/progress/`, ADR 0010 (aus Auftrag 2)

## Warum

Wissen bleibt heute in einzelnen Lektionen stecken (B9). Niemand prüft am Ende eines Moduls, ob die Teile zusammen verstanden sind, und der Lernende sieht nicht, wo seine Lücken sind. Die Theorie ist ausserdem nur beim Starten einer Lektion erreichbar (B10).

## Was zu tun ist

### 1. Theorie jederzeit lesen

- Neue Route `#/lektion/<id>/theorie`: ganzseitige Theorie (Wiederverwendung von `theorieInhalt`), mit Zurück zur Lektion und Knopf „Lektion starten“.
- Auf der Startseite einer Lektion mit Theorie ein Textlink „Nur Theorie lesen“.
- In der Leitner-Wiederholung und im Mischtraining: Buch-Knopf in der Kopfzeile, der die Theorie der Lektion des **aktuellen** Schritts öffnet (die Option `theorie()` der Sitzung muss dafür pro Element funktionieren; erweitere `SitzungsElement` um die Lektions-id oder eine Theorie-Funktion).
- Im Feedback einer **falsch** beantworteten Übung, deren Lektion Theorie hat: Link „Theorie dazu nachlesen“ (öffnet den Dialog).

### 1b. Vorab-Frage auf der Theorieseite

Fragen **vor** dem Lernstoff verbessern das Lernen, auch wenn man sie falsch beantwortet (Pretesting, siehe [forschung.md](forschung.md)). Die Theorieseite vor einer Lektion zeigt deshalb ganz oben einen Kasten „Denk kurz darüber nach“ mit der **Frage** der ersten Übung (nur der Fragetext, ohne Optionen, ohne Bewertung) und dem Hinweis „Die Antwort findest du gleich in der Theorie und in den Übungen“. Nur auf der Seite vor der Sitzung, nicht im Dialog. ADR 0009 um diesen Punkt ergänzen (Abschnitt in ADR 0012 mit Verweis).

### 2. Modul-Check

- Sobald alle Lektionen eines Moduls abgeschlossen sind, zeigt der Lernpfad am Ende des Moduls einen Knoten **„Modul-Check“** (eigene Gestaltung, z. B. Pokal-Icon).
- Inhalt: höchstens 10 Übungen, gemischt aus allen Lektionen des Moduls, **ohne** reine Erklär-Schritte. Bevorzugt: alle `erklaeren`-Übungen des Moduls, dann Übungen, die der Lernende schon einmal falsch oder „eher geraten“ hatte, dann zufällige. Nicht zwei aus derselben Lektion hintereinander, wenn vermeidbar.
- Kein Theorie-Dialog während des Checks (es ist eine Prüfung); im Ergebnis aber Links zur Theorie.
- Ergebnis: Anteil richtig **pro Lektion** als kleine Balken. Lektionen unter 80 % bekommen die Knöpfe „Theorie lesen“ und „Gezielt üben“. Ab 80 % gesamt gilt das Modul als „gefestigt“ (Abzeichen im Lernpfad).
- Antworten fliessen wie sonst in die Leitner-Boxen (Regeln aus ADR 0010).
- Fortschritt: bestes Ergebnis pro Modul speichern (optionales Feld, abwärtskompatibel, kein Versionssprung nötig; Migration testen).
- XP: wie ein Mischtraining plus Bonus für „gefestigt“ (Wert festlegen und im ADR begründen).

### 3. Lückenübersicht

- Neuer Abschnitt auf der Seite **Wiederholen**: „Deine Lücken“. Pro Lektion mit Problemen: Titel, Anzahl Übungen in Box 1, Anzahl „eher geraten“ in den letzten 14 Tagen (falls Auftrag 2 diese Information speichert; sonst Box-Verteilung verwenden).
- Sortiert nach Dringlichkeit, höchstens 8 Einträge, Rest einklappbar.
- Pro Eintrag: „Theorie lesen“ und „Gezielt üben“ (Sitzung nur mit den Übungen dieser Lektion, schwache zuerst).
- Leer-Zustand mit positivem Text.

### 4. Mischtraining gewichten

Im Mischtraining Übungen aus niedrigen Boxen und aus Lektionen mit Lücken bevorzugen (z. B. Gewichtung 3 : 2 : 1 nach Box), weiterhin über Module gemischt.

### 5. Tests

- Logik (Auswahl der Übungen für den Modul-Check, Gewichtung, Speicherung des besten Ergebnisses) in `tests/*.test.ts`.
- `tests/app.test.ts`: Route `#/lektion/<id>/theorie`, Modul-Check erscheint erst nach allen Lektionen eines Moduls, Ergebnis mit Lektionsbalken, Lückenübersicht mit „Gezielt üben“.

### 6. Doku

- README: Lernmechaniken (Modul-Check, Lücken, Theorie jederzeit).
- ADR 0012 „Modul-Check und Lückenübersicht“.

## Nicht tun

- Keine Inhalte ändern.
- Leitner-Regeln nicht ändern (gehören zu ADR 0010); nur deren Funktionen verwenden.

## Abnahme

- Modul 1.1 im Erkundungsmodus abschliessen → Modul-Check erscheint, läuft durch, Ergebnis zeigt Balken pro Lektion.
- Eine falsche Antwort zeigt „Theorie dazu nachlesen“, der Dialog öffnet die richtige Lektion.
- Handy und Desktop, hell und dunkel angesehen. Alle Prüfungen grün.
