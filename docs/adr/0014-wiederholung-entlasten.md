# 0014 – Wiederholung entlasten und Lehrplan-Lücken schliessen

- Status: Angenommen
- Datum: 2026-12-21
- Ersetzt teilweise: [0010](0010-wiederholung-aller-uebungen.md) (welche Übungen eine Karte bekommen, Reihenfolge in der Sitzung)
- Ergänzt: [0005](0005-lerndidaktik.md), [0012](0012-modul-check-und-luecken.md)

## Kontext

**Zu viele Karten.** Seit ADR 0010 bekam jede beantwortete Übung eine Karte. Bei 168 Lektionen sind das 1081 Karten. Eine Simulation (eine Lektion pro Tag, 75 % sicher richtig in der Lektion, 85 % in der Wiederholung) ergab nach 180 Tagen:

| Runden zu 12 Übungen pro Tag | überfällig |
|---|---|
| 1 | 985 |
| 2 | 855 |
| 3 | 488 |
| 4 | 0 |

**Falsche Reihenfolge.** Eine Sitzung nahm zuerst die niedrigen Boxen. Sobald mehr fällig war, als man schaffte, kamen die hohen Boxen nie dran. Der ganze Rückstand lag in Box 3 und höher, also genau dort, wo der lange Abstand das Behalten sichern soll. Verteiltes Wiederholen (Cepeda et al., 2006, siehe [forschung.md](../lernqualitaet/forschung.md)) fand für diese Übungen nicht mehr statt.

**Lücken im Lehrplan.** Es fehlten Container, Iteratoren und Algorithmen, Initialisierung, Ganzzahl-Umwandlungen, Typableitung, Überladungsauflösung, Perfect Forwarding und der Betrieb nach dem Ausliefern.

## Entscheidung

### 1. Drei Karten pro Lektion, Unsicheres immer

`antwortenEinplanen()` in `src/progress/aktionen.ts`:

- **Falsch oder geraten:** immer eine Karte, auch über die Grenze hinaus. Fehler gehen nie verloren.
- **Sicher gewusst:** nur, bis die Lektion `KARTEN_PRO_LEKTION` = 3 Karten hat.
- Unter den sicheren haben Übungen mit freiem Abruf oder Codeverständnis Vorrang (`typVorrang()`): `erklaeren`, `lueckentext`, `fehler-finden`, `code-lesen`, `terminal-deuten`, danach Wiedererkennen. Freier Abruf festigt mehr (Rowland, 2014).

Übungen ohne Karte verschwinden nicht: Mischtraining und Modul-Check ziehen aus allen Übungen. Im Mischtraining zählen sie neu so viel wie Box 2 (vorher 1). Ist eine dort falsch oder geraten, bekommt sie eine Karte.

### 2. Dringlichkeit statt Box

`dringlichkeit()` = Tage Verspätung geteilt durch den Abstand der Box. Ein Tag zu spät ist in Box 1 so dringend wie 16 Tage in Box 4. Bei Gleichstand gewinnt die niedrigere Box. So bleibt nichts dauerhaft liegen.

### 3. Bestehende Stapel: anbieten, nicht löschen

Bestehende Karten bleiben unverändert. Ist mehr als eine Runde fällig, bietet die Seite „Wiederholen“ **„Stapel entlasten“** an: Pro Lektion bleiben mindestens drei Karten, alles aus Box 1 und alles Gemeisterte bleibt. Das Format bleibt Version 3.

Die Migration von Version 1 und 2 füllt abgeschlossene Lektionen nur noch auf drei Karten auf.

### 4. Vier neue Module, elf Lektionen

2.9 Initialisierung, Umwandlungen und Typableitung · 2.10 Container, Iteratoren und Algorithmen (mit Spickzettel) · 3.7 Überladung und Perfect Forwarding · 8.7 Betrieb und Überwachung.

### 5. Neue Lektionen sperren nichts

Bisher war eine Lektion offen, wenn **alle** vorherigen abgeschlossen waren. Eine neue Lektion in Phase 2 hätte jemandem in Phase 5 die nächste Lektion wieder gesperrt. Neu ist eine Lektion offen, wenn ihre **direkte Vorgängerin** abgeschlossen ist oder wenn sie die erste noch offene ist.

## Konsequenzen

- Mit denselben Annahmen halten zwei Runden pro Tag den Stapel klein: höchstens 15 bis 56 offene Übungen in drei Zufallsfolgen. `tests/fortschritt.test.ts` prüft das mit den echten Funktionen.
- Die Annahmen sind Schätzungen. Bei nur 80 % richtig in der Wiederholung wächst der Stapel mit zwei Runden vorübergehend auf rund 130 bis 150 und baut sich nach der letzten neuen Lektion ab. Mit einer Runde pro Tag reicht es nicht (über 400).
- Pro Lektion ist meist eine Erklären-Übung unter den Karten. Eine Runde enthält damit mehr Schreibaufgaben und dauert länger als früher.
- Drei Karten sind eine Faustregel, kein Forschungsergebnis. Die Zahl steht an einer Stelle.
- Wer Phase 2, 3 oder 8 schon abgeschlossen hatte, sieht sie wieder als unvollständig, und das Abzeichen für Phase 3 fehlt, bis die neuen Lektionen erledigt sind. Abzeichen werden aus dem Stand berechnet ([ADR 0008](0008-embedded-architektur-und-neues-design.md)).

### Verworfen

- **Überzählige Karten beim Laden automatisch löschen:** Fortschritt gehört dem Lernenden, das entscheidet er selbst.
- **Nach einem Fehler nur zwei Boxen zurück statt in Box 1:** senkt die Last weiter, war in der Simulation aber nicht nötig und schwächt die einfache Regel.
- **Neue Lektionen sperren, solange viel fällig ist:** bevormundet; der Hinweis auf fällige Übungen genügt.
