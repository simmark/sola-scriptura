# Sola Scriptura – Studienbibliothek 12.1 RC

Die Webapp verbindet Bibelstudium, Buchleser, Handschrift und eine lokale theologische Bibliothek. Der Einstieg ist `index.html`. In der Bibliothek öffnet **Im Buch weiterlesen** den Leser. Der Stift am unteren Rand öffnet die Werkzeuge. **Werk importieren** nimmt Werk-JSON, ConfConv-JSON oder WordPress-WXR entgegen.

## Lokal starten

Im Quellordner `python -m http.server 8000` ausführen und `http://localhost:8000/` öffnen. Ein vorhandener Build liegt bei. Mit `python tools/build.py` wird er reproduziert. Der optionale Parameter `--standalone Sola-Scriptura.html` baut eine einzelne HTML-Datei für den Funktionstest. PWA-Installation und Offline-Update verwenden den modularen HTTP-/HTTPS-Einstieg.

## Update und Review

Vor dem Update in Einstellungen eine lokale Komplettsicherung exportieren. Anschließend auf demselben Browserprofil und derselben Origin öffnen. Die Migration übernimmt die bestehenden Stiftzüge. Das Releasepaket enthält eine Anleitung, einen Patch, Testnachweise und Vergleichsbilder. Einzelheiten stehen in `REVIEW_REPORT.md`, `TEST_REPORT.md` und `BIBLE_SUITE.md`.

Auf GitHub ist der Pages-Workflow für `main` vorhanden. Die Prüfung auf Pull Requests läuft getrennt. Eine Veröffentlichung setzt eine bewusste Freigabe des Reviews voraus. Zur Vorschau genügt der lokale Start. Browserdaten, private Werke und Google-Zugangsdaten gehören nicht ins Repository.

© 2026 Simon Mark – Sola Scriptura. Für den eigenen Programmcode gilt `LICENSE.txt`. Datenquellen und Fremdmaterial behalten ihre jeweiligen Bedingungen.

## Frühere Bedienungsanleitungen

Die Dateien `V11-ANLEITUNG.md` und `V10-HISTORIE.md` dokumentieren die früheren Ausgaben. Der aktuelle Teststand steht in `TEST_REPORT.md`.
