# Prüfbericht · Sola Scriptura 13.0 RC

## Grundlage

Die beigefügte HTML-Datei entspricht bytegenau dem früher ausgelieferten 12.1-Standalone-Build. Ihr SHA-256 lautet `3cf7e948d92bfabcb6faa77ec6c8b517f48021cfcc5c2247eaaef0f013af7350`. Beide vorhandenen Remote-Branches wurden verglichen. `main` stand auf `c045a3e6b224db08c39ef87407b144a8146a5180`. Führend für den Entwicklungsbranch war `review/v12-1-studienbibliothek` auf `e2737172eb1e6418b2bb07674bcbc771a0c2abc1`. Bei Beginn war der 12.1-PR offen und nicht gemergt.

Reproduktion in Chromium 149.0.7827.0, Headless Linux, Python Playwright. Vollständiges Psalm-2-Kapitel mit zwölf Versen aus Luther 1912, importiert aus dem in der App verwendeten Datenprojekt midvash/bible-data. Für Hebräer 1,5 kommt ein lokaler Testauszug zum Einsatz. Striche und Kommentare im Prüfmaterial sind synthetische Beispiele. Private Bibliotheksdaten wurden ausschließlich lokal geprüft. [Datenquelle](https://github.com/midvash/bible-data)

## Reproduktion und Änderungen

- **Handschrift in 12.1.** Die neue Schriftgröße 14 ließ den sichtbaren Pfad von 1 auf 0 fallen, während die Datenbank weiter einen Stiftzug enthielt. Ursache war die layoutabhängige Projektion bei abweichender Geometrie. Version 13 speichert die ursprünglichen Zeichenkoordinaten und stellt die Gruppe über einen antippbaren Randhinweis bereit.
- **Druck in 12.1.** Vor dem Druckaufruf hatte der Druckcontainer keine Stiftpfade. Das erzeugte A5-PDF enthielt keine blaue Vektorgeometrie. Eine zusätzliche Seite enthielt nur den Seitenfuß. Version 13 montiert messbare Druckseiten mit dem endgültigen Seitensatz. Stiftebenen und Anhänge stehen vor dem Druckaufruf bereit.
- **Visuelle Iterationen.** Bei der ersten Prüfung blendeten globale Reader-Regeln Teile des Fokus-Dialogs aus. Die Fokus-Kopfzeile und der Inspector verwenden jetzt getrennte Layoutregeln. Nach der zweiten Prüfung wurden die Werkzeuge vom allgemeinen Navigationslayout entkoppelt und die Schreibfläche vertikal erweitert.
- **Austausch.** Der Dublettenvergleich kanonisiert die Reihenfolge der JSON-Felder. Die Datenbank behandelt identische IDs mit anderem Inhalt als Konflikt. Das bestehende Objekt wird beim Zusammenführen beibehalten. Gleichzeitige Änderungen desselben Strichs oder Kommentars in zwei Tabs werden beim Schreiben erkannt.

## Abnahme

| Status | Prüfbereich | Ergebnis |
|---|---|---|
| PASS | Psalm 2 und Vers-Fokus | Einzelklick selektiert, Doppelklick/Doppeltipp öffnet. Zehn emulierte Pen-Striche bleiben mit Druck und Koordinaten in einer Gruppe am ersten Vers. Der Hintergrund ist während des Dialogs inert. |
| PASS | Wortanker und Reflow | Marker, Kreis, Welle, Linie sowie Klammer an „toben die Heiden,“ bleiben adressierbar. 18 → 14 → 17 → 18, andere Schrift, Rand/Zeilenabstand, A4/A5, ein/zwei Spalten und Wechsel zwischen Einzel-, Flow-, Stack- und Spread-Ansicht geprüft. Die Koordinaten der freien Gruppe bleiben gleich. Eindeutiger vorangestellter Text wird erkannt, Wiederholung und Textaustausch bleiben prüfbedürftig. |
| PASS | Klammer und Gruppierung | Explizite Auswahl, Freihand, opt-in Fineliner-Vorschlag mit Rohvektorerhalt und Lasso-Umgruppierung im Browser geprüft. Der Erkennungsfall prüft eine synthetische Klammer, keine Handschrift-Klassifikationsgenauigkeit. |
| PASS | Kommentare und Verweise | Zwei Kommentare am selben Vers, Verbindung zum Wortanker, persönliche Auswahl mit Bibelstellenbrowser, Bereich, Rückverweis, Vorschau, Öffnen im Zusammenhang und Browser-Zurück. Handy und Tablet prüfen zusätzlich das Schreiben eines Kommentars mit Touch-Wortmarkierung und Reload. |
| PASS | PDF | Je zwei Seiten für A4 und A5. Auslesbarer Bibel- und Kommentartext auf dem aktuellen Export, farbige Vektorformen und zehn blaue Vektorpfade im Handschriftanhang. Alle vier Seiten gerendert und visuell betrachtet. |
| PASS | PNG, JPEG, SVG | A4-PNG mit 2.480 × 3.508 px bei 300 dpi, A4-JPEG mit 1.240 × 1.754 px bei 150 dpi. Dekodiert und visuell geprüft. Einzel- und Mehrseitenausgabe im Browser. SVG exportiert das Layout als eingebetteten XHTML-Block (foreignObject). Rasterexport ist für Weitergabe an Fremdprogramme robuster. |
| PASS | Studienausgabe und JSON | Layout samt Seitenbild fixiert. Fixierte Seite geöffnet. Editierbares Datenpaket in frischem Profil importiert. Doppelte Einträge übersprungen und Konflikt erhalten. Datenbank-Re-Read nach Reload bestätigt. |
| PASS | Bestehende Regressionen | Werk-/ConfConv-/WordPress-Import, private Bibliothek mit 25 Werken, Suche und Navigation, Palette, Zoomanker, getrennte Änderungen in zwei Tabs, Schema 5/7, Service Worker und Offline-Update. |
| PARTIAL | Freihand im reflowten Buch | Freie Handschrift wird in ihrem festen Koordinatenraum und bei passendem Satz auf der Originalseite gezeigt. Umformatierte Bücher zeigen verknüpfte Randhinweise. Fokus-Handschrift und nicht direkt abbildbare Gruppen stehen im Exportanhang. |
| PARTIAL | Migration und Konfliktprüfung | Bestehender lokaler Zustand und alte Sicherungen werden weiterhin gelesen. Reale Datenbank und Wiederanlauf wurden geprüft. Keine vollständige Testkampagne mit Prozessabbruch mitten in jeder Transaktion, vollem Speicher oder konkurrierenden Notizedits über mehrere Geräte. |
| PARTIAL | Verszählung und Erkennung | Verweise benutzen die gewählte Ausgabe. Abweichende Verszählung und fehlende Texte werden nicht durch automatische Inhaltszuordnung ausgeglichen. Freihand-Pfeilvorschläge und mehrsprachige/RTL-Randfälle sind nicht vollständig abgenommen. |
| BLOCKED | Reale Hardware | Physischer Samsung S Pen, Handballenerkennung, echte Android-Tastatur/Zurück-Geste und Papierdruck konnten hier nicht geprüft werden. |
| NOT TESTED | Weitere Browser und Konten | Firefox, WebKit und echte Google-OAuth-Sitzung. Native Android-/Windows-Pakete gehören nicht zu diesem Web-Release. |

## Viewports und Leistung

Die neue Fokusmatrix umfasst 320×568, 360×640, 393×850, 412×915, 568×320, 915×412, 768×1024, 1024×768, 1280×800, 1366×768, 1440×900, 1920×1080 und 2560×1440 CSS-Pixel. Die ältere 23er-Matrix testet den normalen Buchleser erneut. Sie enthält die zusätzlichen Breakpoints und Zoom-/Palettenfälle. PNGs zeigen die Fokusansicht, den Inspector, den Dunkelmodus, die Psalmseite und die Vorschau. Die Zahlen pro Profil stehen im Paket unter `evidence/`. Im Standard-Hochformat ist die Palette 110 CSS-Pixel hoch.

Ein lokaler Headless-Messlauf mit 800 synthetischen Strichen zu je 64 Punkten schrieb etwa 1,32 MB serialisierte Koordinaten in rund 88 ms. Zehn Umbrüche lagen in diesem Lauf zwischen 13 und 35 ms. Der einseitige Kapitel-Export mit Anhang wurde in rund 12 ms aufbereitet. Diese Werte sind keine Messung der S-Pen-Latenz und kein Peak-Heap-Benchmark.

## Reproduzieren

```sh
python tools/build.py --standalone Sola-Scriptura-13.0.html
python -m pip install playwright
python -m playwright install chromium
python tests/check_assets.py
python tests/run_review.py --output _qa
python tests/test_study13.py --standalone Sola-Scriptura-13.0.html
python tests/benchmark_study.py
pdftoppm -scale-to 900 -png _qa/v13-psalm2-A5.pdf _qa/A5-Seite
pdftoppm -scale-to 900 -png _qa/v13-psalm2-A4.pdf _qa/A4-Seite
```

Optional setzt `BROWSER_EXECUTABLE` einen bestehenden Chromium-Pfad. Die volle Bibliotheksprüfung akzeptiert `--private /pfad/zur/Bekenntnisdatei.json`. Die Testpakete enthalten ausschließlich Beispielmaterial. Vektor- und Textprüfungen wurden zusätzlich mit PyMuPDF durchgeführt.

## Manuelle S-Pen-Abnahme

1. Auf dem Gerät zunächst eine Sicherung erstellen und die Vorschau mit einer leeren oder separat importierten Testbibliothek öffnen.
2. Psalm 2 bei Schrift 18 öffnen. Einmal antippen, dann mit dem Finger doppelt tippen. Im Vers-Fokus zehn Striche mit dem S Pen schreiben, den Handballen absetzen und mit zwei Fingern zoomen. Prüfen, dass der Versbezug erhalten bleibt.
3. Wörter mit dem Pen im Auswahlmodus wählen, eine Klammer setzen und die zugehörige Erklärung als Gruppe wiederfinden. Freihand radieren, wiederherstellen und neu zuordnen.
4. Schrift auf 14 und 17 ändern. Die Wortmarkierung prüfen. Über das Randzeichen die freie Gruppe und ihre Originaldarstellung öffnen.
5. Eine Parallelstelle am Rand öffnen, zur Stelle springen und zurück. Anschließend A5 als PDF speichern. Auf der zweiten Seite des Prüfbeispiels stehen Handschrift und Kommentare.
6. Auf dem Handy in Querformat rotieren, die Bildschirmtastatur öffnen und Android-Zurück betätigen. Danach in den Flugmodus wechseln und aus derselben PWA erneut öffnen.

## Nachprüfung 13.1 · Johannes 4

Das Fehlerbild zeigte Randverweise der linken Spalte rechts auf Blatt 1 und beim PNG eine Fußzeile im Textbereich. Kreise und Linien lagen im Bild auf anderen Wörtern als in der Leseansicht. Die Rasterisierung hatte selektiv berechnete CSS-Eigenschaften kopiert. Im Bild wurden damit Zeilen anders umbrochen, obwohl die Stiftebene weiterhin die Positionen aus der ursprünglichen Seite verwendete.

Der Browser-Test `tests/test_print_margins.py` lädt Johannes 4 (Elberfelder 1905) als A5-Doppelsatz. Er prüft Außenränder, Reihenfolge zweier Themen am linken Vers, nummerierte Zielstellen, Vorschau sowie eine einzige Pfeilspitze unter dem letzten Textfragment. Er vergleicht die Position von Fußzeile, Spalten und Versfragmenten der Exportvorlage mit dem SVG-Inhalt und vergleicht die Pfade der Stiftebene. Danach lädt er das PNG in 1.748 × 2.480 Pixeln bei 300 dpi über die Oberfläche herunter und erzeugt das PDF. Beide PDF-Seiten und die PNG-Beispiele wurden visuell geprüft. Der Prüfablauf unterstützt auch die einzeln geöffnete Standalone-Datei über `--standalone`.

Vorhandene Referenz- und Markierungsdaten werden weitergelesen. Bereits als PNG ausgegebene Seiten und eingefrorene Originale behalten ihren gespeicherten Stand. Ein neuer Export aus der editierbaren Seite verwendet die korrigierte Geometrie.
