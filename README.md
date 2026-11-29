# Sola Scriptura – Studienbibliothek 13.1 RC

Die Webapp verbindet Bibelstudium, Buchleser, Handschrift und eine lokale theologische Bibliothek. Der Einstieg ist `index.html`. In der Bibliothek öffnet **Im Buch weiterlesen** den Leser. Der Stift am unteren Rand öffnet die Werkzeuge. **Werk importieren** nimmt Werk-JSON, ConfConv-JSON oder WordPress-WXR entgegen.

## Verse Focus Studio

Im Buch einen Vers einmal antippen, um ihn zu wählen. Ein Doppeltipp oder Doppelklick öffnet **Vers bearbeiten**. Die vergrößerte Schreibfläche gehört ausschließlich zu diesem Vers. Mit dem S Pen schreiben oder für Maus und Finger unten **Zeichnen** wählen. Unter **Notizen & Verweise** findest du freie Handschrift, Wortbindung, persönliche Kommentare und Parallelstellen. Mit **Wortgruppe wählen** die gewünschten Wörter markieren und über die erweiterte Palette beispielsweise **Klammer oben** auswählen.

Kompakte Verweise im Seitenrand zeigen die zugehörige Versnummer. Ein Antippen öffnet die Vorschau und **Im Zusammenhang öffnen** führt zum Ziel. Mit Zurück kehrst du zum Buch zurück.

**Studienbibeln & Import** bietet eigene, layoutfixierte Ausgaben mit separater Notizebene und Originalseiten. **PDF / Druck** öffnet den Seitenauswahldialog mit PDF, PNG, JPEG, SVG und editierbarem JSON. Nach Umbruch erscheint versgebundene freie Handschrift im Anhang, sofern sie nicht im ursprünglichen Koordinatenraum auf die Seite passt.

Datenformat und Update erklärt [STUDY-FORMAT.md](STUDY-FORMAT.md). Die Abnahme von Version 13 steht in [TEST-REPORT-13.md](TEST-REPORT-13.md).

## Lokal starten

Im Quellordner `python -m http.server 8000` ausführen und `http://localhost:8000/` öffnen. Ein vorhandener Build liegt bei. Mit `python tools/build.py` wird er reproduziert. Der optionale Parameter `--standalone Sola-Scriptura.html` baut eine einzelne HTML-Datei für den Funktionstest. PWA-Installation und Offline-Update verwenden den modularen HTTP-/HTTPS-Einstieg.

## Update und Review

Vor dem Update in Einstellungen eine lokale Komplettsicherung exportieren. Anschließend auf demselben Browserprofil und derselben Origin öffnen. Die Migration übernimmt die bestehenden Stiftzüge. Das Releasepaket enthält eine Anleitung, einen Patch, Testnachweise und Vergleichsbilder. Einzelheiten stehen in `REVIEW_REPORT.md`, `TEST_REPORT.md` und `BIBLE_SUITE.md`.

Auf GitHub ist der Pages-Workflow für `main` vorhanden. Die Prüfung auf Pull Requests läuft getrennt. Eine Veröffentlichung setzt eine bewusste Freigabe des Reviews voraus. Zur Vorschau genügt der lokale Start. Browserdaten, private Werke und Google-Zugangsdaten gehören nicht ins Repository.

© 2026 Simon Mark – Sola Scriptura. Für den eigenen Programmcode gilt `LICENSE.txt`. Datenquellen und Fremdmaterial behalten ihre jeweiligen Bedingungen.

## Frühere Bedienungsanleitungen

Die Dateien `V11-ANLEITUNG.md` und `V10-HISTORIE.md` dokumentieren die früheren Ausgaben. Der aktuelle Teststand steht in `TEST_REPORT.md`.
