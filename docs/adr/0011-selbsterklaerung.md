# 0011 – Selbsterklärung mit Musterantwort und Selbstbewertung

- Status: Angenommen
- Datum: 2026-12-11
- Ergänzt: [0005](0005-lerndidaktik.md)

## Kontext

Alle Übungen der App prüfen **Wiedererkennen**: Man wählt eine Option, tippt einen Baustein an oder ordnet zu (Befund B4 in [docs/lernqualitaet](../lernqualitaet/README.md)). Wer eine Option als richtig erkennt, kann sie damit noch nicht erklären, und das Gefühl „kann ich“ trügt.

Die Forschung ist hier eindeutig ([forschung.md](../lernqualitaet/forschung.md)):

- Freier Abruf (recall) festigt mehr als Wiedererkennen (recognition) (Rowland, 2014).
- Aufforderungen zur Selbsterklärung (self-explanation) wirken mit g = 0,55 über 64 Studien (Bisra et al., 2018).
- Lernende überschätzen ihre eigenen freien Antworten stark. Ein Vergleich mit der Musterantwort senkt die Überschätzung, ein Vergleich **Punkt für Punkt** („idea units“) senkt sie weiter (Rawson & Dunlosky, 2007, und Folgestudien).

Randbedingungen aus [0001](0001-statische-app-ohne-backend.md): kein Backend, keine Konten, keine Daten verlassen den Browser.

## Entscheidung

Neuer Übungstyp `erklaeren` mit `frage`, 2–4 `kernpunkte`, `musterantwort` und optional `code`, `terminal`, `erklaerung`, `hinweis`.

Ablauf:

1. Der Lernende schreibt eine Antwort in eigenen Worten (Textfeld mit Zeichenzähler).
2. Ab 15 Zeichen kann er „Mit Musterantwort vergleichen“. Die eigene Antwort bleibt schreibgeschützt sichtbar, darunter erscheinen Musterantwort und Kernpunkte als Checkliste: „Was davon steckt in deiner Antwort?“
3. Er hakt die getroffenen Kernpunkte ab und prüft. **Richtig ist die Übung nur, wenn alle Kernpunkte abgehakt sind.** Das Feedback nennt die fehlenden Punkte und zeigt `erklaerung`.
4. „Ich weiss es nicht“ deckt Musterantwort und Kernpunkte sofort auf. Die Übung gilt als falsch und kommt damit in die Wiederholung. Der Text dazu ist bewusst freundlich: Ehrlichkeit soll sich nicht wie Versagen anfühlen, denn eine geschönte Selbstbewertung schadet nur dem Lernenden selbst.

Details:

- `erklaeren` zählt als Übung: für die Regel „mindestens die Hälfte sind Übungen“ und für die Leitner-Boxen.
- Die eingegebene Antwort wird **nicht** gespeichert. Beim nächsten Mal schreibt man sie neu, das ist der Abruf, um den es geht.
- Der Validator begrenzt Kernpunkte auf 15 und die Musterantwort auf 80 Wörter. Kurze, einzelne Aussagen sind die Bedingung dafür, dass der Punkt-für-Punkt-Vergleich funktioniert. Die Zahlen sind unsere Faustregel, nicht aus Studien abgeleitet.
- „Prüfen“ ist schon nach dem Vergleichen möglich, auch ohne Haken. „Keinen Kernpunkt getroffen“ ist eine ehrliche Selbstbewertung und darf nicht blockieren.
- Enter im Textfeld macht einen Zeilenumbruch. Der Renderer stoppt dafür die Weitergabe des Enter-Ereignisses am Textfeld, solange es bearbeitbar ist. So bleibt die globale Enter-Taste der Sitzung (`src/ui/sitzung.ts`) unverändert.

## Konsequenzen

- Es gibt erstmals eine Übung, die Abruf in eigenen Worten verlangt. Die Inhalts-Aufträge ergänzen pro Lektion mindestens eine.
- Die Qualität hängt an den Kernpunkten. Vage Punkte („versteht den Compiler“) machen die Selbstbewertung wertlos. Die Schreibhinweise im README verlangen deshalb konkrete, eindeutig wiedererkennbare Aussagen.
- Die Selbstbewertung kann geschönt werden. Das nehmen wir in Kauf: Die App vergibt dafür keine Vorteile, die sich zu erschleichen lohnen, und wer schummelt, verliert nur die Wiederholung.
- Für Lernende ist der Typ aufwendiger als eine Auswahlfrage, besonders auf dem Handy. Er wird deshalb sparsam eingesetzt (etwa eine pro Lektion), nicht als Ersatz für die schnellen Typen.

### Verworfene Alternativen

- **Stichwort-Abgleich** (die Antwort enthält „noexcept“ → Punkt erfüllt): belohnt das Abschreiben von Begriffen statt des Verstehens, scheitert an Synonymen, Umschreibungen und Tippfehlern, und Lernende würden auf Stichwörter hin schreiben statt zu erklären.
- **KI-Bewertung des Freitexts:** braucht ein Backend oder einen API-Schlüssel im Browser, schickt Eingaben an Dritte und widerspricht damit [0001](0001-statische-app-ohne-backend.md). Die Bewertung wäre ausserdem nicht reproduzierbar und für Inhalte nicht testbar.
- **Nur Musterantwort zeigen, ohne Checkliste:** einfacher, aber die Forschung zeigt, dass Lernende sich dann stärker überschätzen als beim Vergleich Punkt für Punkt.
- **Antwort speichern und beim nächsten Mal zeigen:** würde den Abruf in der Wiederholung durch Wiederlesen ersetzen und Freitext dauerhaft im `localStorage` ablegen.
