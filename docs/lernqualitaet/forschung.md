# Forschungsgrundlage

Gegencheck des Arbeitsplans mit der Lernforschung (Stand 2026-12-11). Pro Massnahme: was die Forschung sagt, wie belastbar das ist, und was daraus für die App folgt. Die Angaben stammen aus den Abstracts, Übersichtsarbeiten und Zusammenfassungen, die unten verlinkt sind. Wer eine Zahl zitiert, prüft sie im Originalartikel.

## Übersicht

| Massnahme im Plan | Befund der Forschung | Belastbarkeit | Folge für den Plan |
|---|---|---|---|
| Abrufen statt Wiederlesen, viele Übungen | Practice testing ist eine der zwei Techniken mit „hoher Nützlichkeit“ (Dunlosky et al., 2013). Testen schlägt Wiederlesen mit etwa d = 0,50 (Rowland, 2014) | hoch | bleibt Kern der App |
| Verteiltes Wiederholen (Leitner) | Distributed practice ebenfalls „hohe Nützlichkeit“ (Dunlosky et al., 2013). Der beste Abstand wächst mit der gewünschten Behaltensdauer, grob 10–20 % davon (Cepeda et al., 2006) | hoch | Wiederholen von **allem**, nicht nur von Fehlern (Auftrag 2) |
| Wachsende Abstände (1, 3, 7, 16, 35 Tage) | Wachsende Abstände helfen kurzfristig; langfristig sind sie gleich gut wie gleiche Abstände (Karpicke & Roediger, 2007; Kang et al., 2014). Entscheidend ist, *dass* verteilt wird | mittel | Abstände bleiben, aber als Heuristik, nicht als bewiesenes Optimum (Auftrag 2, ADR 0010) |
| Eingeben statt Wiedererkennen (Lückentext ohne Bausteine, Erklären) | Abruf in freier Form (Recall) bringt mehr als Wiedererkennen (Recognition) (Rowland, 2014; Übersicht Karpicke, 2025) | hoch | Auftrag 2 (Lückentext ohne Bausteine ab Box 3) und Auftrag 3 |
| Selbsterklärung („Erklären“-Übung) | Aufforderungen zur Selbsterklärung wirken mit g = 0,55 über 64 Studien (Bisra et al., 2018). Dunlosky et al. (2013) bewerten Selbsterklärung und Elaboration als „mittel nützlich“ | hoch | Auftrag 3 |
| Selbstbewertung mit Kernpunkt-Checkliste | Lernende überschätzen ihre eigenen Antworten stark. Ein Vergleich mit der vollständigen Musterantwort senkt die Überschätzung, ein Vergleich Punkt für Punkt („idea units“) senkt sie weiter (Rawson & Dunlosky, 2007, und Folgestudien) | mittel bis hoch | Kernpunkte müssen konkret und einzeln prüfbar sein (Auftrag 3, 4, 6) |
| Erklärendes Feedback, auch bei richtiger Antwort | Erklärendes Feedback wirkt deutlich stärker (0,49) als nur „richtig/falsch“ (0,05) oder nur die richtige Antwort (0,32) (Van der Kleij et al., 2015) | hoch | Begründung auch für die richtige Option (Regel `Q-BEGRUENDUNG`) |
| „Sicher gewusst / eher geraten“ | Sicher geglaubte Fehler werden nach Feedback besonders gut korrigiert (Hypercorrection, Butterfield & Metcalfe, 2001; vielfach repliziert). Dass „richtig geraten“ für die Planung wie falsch zählen soll, ist plausibel, aber nicht direkt untersucht | mittel | bleibt; im ADR als begründete Annahme kennzeichnen |
| Keine Rate-Muster in Auswahlfragen | Richtlinien für Auswahlfragen verlangen gleich lange Optionen; eine längere richtige Option macht Fragen nachweislich leichter (Haladyna et al., 2002; Rodriguez, 1997) | hoch | Regeln `Q-LAENGE`, `Q-FEST` (Auftrag 1) |
| Anzahl Optionen | **Drei** Optionen (eine richtige, zwei plausible Ablenker) sind in den meisten Fällen optimal (Rodriguez, 2005, Meta-Analyse über 80 Jahre). Wichtiger als die Anzahl ist, dass jeder Ablenker plausibel ist | hoch | **Korrektur:** keine Regel „lieber vier Optionen“. Vier nur, wenn es eine vierte echte Fehlvorstellung gibt |
| Theorie vor den Übungen | Für Einsteiger hilft Anleitung vor dem Problemlösen; für Fortgeschrittene kann sie schaden (Expertise-Reversal, Kalyuga, 2007) | hoch | Theorie kurz und überspringbar halten (wie umgesetzt) |
| Mit einer Frage beginnen | Eine Frage **vor** dem Lernstoff verbessert das Lernen, selbst wenn man sie falsch beantwortet (Pretesting, Richland et al., 2009; Kornell et al., 2009) | mittel bis hoch | Spannung zur Theorie zuerst: Die Theorieseite zeigt oben eine kurze Vorab-Frage zum Nachdenken, ohne Bewertung (Auftrag 5) |
| Mischtraining über Module | Interleaving „mittel nützlich“ (Dunlosky et al., 2013) | mittel | bleibt (Auftrag 5 gewichtet schwache Übungen) |

## Was die Forschung *nicht* trägt

- Konkrete Schwellen wie „richtige Option höchstens 1,4-mal so lang“ oder „Begründung mindestens 8 Wörter“ sind **unsere** Faustregeln, um Rate-Muster messbar zu machen. Sie sind nicht aus Studien abgeleitet.
- Die meisten Studien arbeiten mit Vokabeln, Fakten oder Texten, oft mit Studierenden. Für technische Fertigkeiten wie C++-Code lesen gibt es weniger direkte Belege. Die Übertragung ist plausibel, aber nicht bewiesen.
- Die Wirkung von XP, Streaks und Abzeichen auf das Lernen ist nicht Teil dieses Plans und wurde nicht geprüft.

## Quellen

- Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students' learning with effective learning techniques. *Psychological Science in the Public Interest, 14*(1), 4–58. https://doi.org/10.1177/1529100612453266 · Zusammenfassung: https://www.psychologicalscience.org/news/releases/which-study-strategies-make-the-grade.html
- Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin, 140*(6), 1432–1463. https://pubmed.ncbi.nlm.nih.gov/25150680/
- Karpicke, J. D. (2025). Übersicht zu retrieval-based learning. https://learninglab.psych.purdue.edu/downloads/2025/2025_Karpicke_Retrieval_Based_Learning_Review.pdf
- Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks. *Psychological Bulletin, 132*(3), 354–380. https://pubmed.ncbi.nlm.nih.gov/16719566/
- Karpicke, J. D., & Roediger, H. L. (2007). Expanding retrieval practice promotes short-term retention, but equally spaced retrieval enhances long-term retention. https://profiles.wustl.edu/en/publications/expanding-retrieval-practice-promotes-short-term-retention-but-eq/
- Kang, S. H. K., Lindsey, R. V., Mozer, M. C., & Pashler, H. (2014). Retrieval practice over the long term: Should spacing be expanding or equal-interval? *Psychonomic Bulletin & Review, 21*(6), 1544–1550. https://www.doi.org/10.3758/s13423-014-0636-z
- Bisra, K., Liu, Q., Nesbit, J. C., Salimi, F., & Winne, P. H. (2018). Inducing self-explanation: A meta-analysis. *Educational Psychology Review*. https://doi.org/10.1007/s10648-018-9434-x
- Rawson, K. A., & Dunlosky, J. (2007). Improving students' self-evaluation of learning for key concepts in textbook materials. *European Journal of Cognitive Psychology, 19*, 743–768. Folgestudie zu Idea-Unit-Standards: https://link.springer.com/article/10.1007%2Fs11409-016-9159-5
- Van der Kleij, F. M., Feskens, R. C. W., & Eggen, T. J. H. M. (2015). Effects of feedback in a computer-based learning environment on students' learning outcomes: A meta-analysis. https://people.acer.org/en/publications/effects-of-feedback-in-a-computer-based-learning-environment-on-s/
- Butterfield, B., & Metcalfe, J. (2001). Errors committed with high confidence are hypercorrected. Übersicht und Replikationen: https://pmc.ncbi.nlm.nih.gov/articles/PMC4036076
- Haladyna, T. M., Downing, S. M., & Rodriguez, M. C. (2002). A review of multiple-choice item-writing guidelines for classroom assessment. https://experts.umn.edu/en/publications/a-review-of-multiple-choice-item-writing-guidelines-for-classroom/ · Zur Länge der Optionen: https://dx.doi.org/10.5093/psed2018a20
- Rodriguez, M. C. (2005). Three options are optimal for multiple-choice items: A meta-analysis of 80 years of research. *Educational Measurement: Issues and Practice, 24*(2), 3–13. https://www.scilit.net/publications/7472f847c6d87e2d4bf7669f305be3c8
- Kalyuga, S. (2007). Expertise reversal effect and its implications for learner-tailored instruction. *Educational Psychology Review*. https://www.doi.org/10.1007/S10648-007-9054-3
- Richland, L. E., Kornell, N., & Kao, L. S. (2009). The pretesting effect: Do unsuccessful retrieval attempts enhance learning? https://learninglab.uchicago.edu/Pre-Testing_files/RichlandKornellKao.pdf · Übersicht 2023: https://link.springer.com/doi/10.1007/s10648-023-09814-5
