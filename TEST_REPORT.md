# Prüfbericht · Sola Scriptura 12.1 RC

**18 von 18 lokalen Prüfläufen bestanden.** Einer davon prüfte die persönliche Werkdatei außerhalb des Repositorys. Die Gerätematrix ist ein eigener Prüflauf mit 23 Profilen. Der getestete Quellbaum des GitHub-Review-Commits `025b79b5856e39c208d7fa57e434cd6a25f95820` ist identisch mit dem lokalen Prüfcommit `4bfb469c7f7a8886ff963e845975dfda31570e44`. Die nachgereichten Berichte ändern die Laufzeitdateien nicht. [Review-PR](https://github.com/simmark/sola-scriptura/pull/1)

Browser war Chromium 149.0.7827.0 (Headless, Linux), automatisiert mit Python Playwright 1.62.0. Jeder Funktionstest nutzte einen HTTP-Unterpfad, echte Browserdatenbanken und ein frisches Profil, sofern der Test nicht ausdrücklich ein erhaltenes Profil verlangte. Das separate Standalone-HTML wurde als lokale Datei geöffnet. Das Prüfarchiv enthält die Original-PNGs in `screenshots/` und die Einzelergebnisse in `evidence/`.

## Befunde je Ablauf

| Status | Prüfgegenstand | Nachweis |
|---|---|---|
| PASS | Zwei-Zeilen-Palette, zusätzliches Werkzeug, Verkleinern und Schließen | Alle Matrixprofile. Bei 393 × 850 blieben 740 Pixel Lesebereich. Bei kleinen Breiten lassen sich Werkzeuge und Farben horizontal erreichen. |
| PASS | Seitendock und echtes Spread | Seitlich reservierter Bereich, vollständig erreichbare horizontale Ränder. A4/A5, eine/zwei Spalten, Schrift und Rand im Annotationstest. |
| PASS | Touch, Maus, Zeichenwahl und gruppierte Wörter | Auf synthetischem Text „Gesetz“ und „Jesus Christus“ per echter Maus ausgewählt. Benachbarte Wörter bilden einen Bereich, getrennte Treffer bleiben getrennt. Emulierte Touchpunkte, zwei Finger, Einzelzeichen, Undo/Redo und drei separat gespeicherte Favoriten. |
| PASS | Stift, Radieren und Abbruch | Emuliertes Pen-Event mit Druck zeichnet freie Vektoren. Freihand radieren und wiederherstellen. Touch-Abbruch und zweiter Finger hinterließen im Test keinen Phantomstrich und keine Auswahl. |
| PASS | Zoom und Inhalt | 100/200/350/500 %, horizontale Endpositionen. Gemessener Strg-Rad-Ankerfehler in beiden Achsen unter einem CSS-Pixel. Pinch bei 350 % ebenfalls unter einem Pixel im Testpunkt. Zwei Zoomfaktoren 125/150 % als CSS-Skalierung sowie 200 % für die Bibliothek. |
| PASS | Buchsatz und semantische Zuordnung | 16 Seiten bei einem langen synthetischen Abschnitt. Vollständige Rekonstruktion aller Zeichen, keine überlaufende Testspalte. Wellenlinie auf einem späteren Fragment erhält den Zeichenoffset des gesamten Abschnitts. Vollständiges Johannesbuch mit 21 Kapiteln und 879 Versen in 88 A5-Seiten gesetzt. |
| PASS | Studien-/Buchansicht, Sammlung und Version | Wortmarkierung nach A4/Spalten-/Schriftwechsel, Versnotiz, Marker, Notizbuch, Tags, Datum, Filter, Rücksprung, Browser-Zurück sowie bestätigtes Löschen. Gespeicherte Striche nach Reload identisch, keine Übertragung von Wortmarkierungen auf die andere Übersetzung. |
| PASS | Import und Redaktion | Die private JSON mit 25 Werken und 1.441 Abschnitten ließ sich lokal einlesen, durchsuchen, bearbeiten und nach Reload erneut öffnen. Synthetische Daten prüften ID-Konflikt, Bibelverweise und Werkvergleich. Separater Lesetest für SQLite mit doppelter Abschnitt-ID. |
| PASS | Website und ConfConv | Synthetischer WXR-Artikel mit zwei Abschnitten. Sechs redaktionelle Arbeitshefte inklusive gültiger Bibelreferenzen. Formatierter ConfConv-Absatz in Studium und Buch; JSON-Rückexport und ursprüngliche Formatläufe nach Korrektur geprüft. Der Android-Rückexport ist JSON. |
| PASS | Offline und Update | Service Worker unter `/sola-scriptura/`, modulgesteuerter Download bei kontrollierter HTTP-Antwort, Netzverlust, Offline-Reload und vollständiger Browserneustart im selben Profil. Eine neue Worker-Version wartete bis zum Schließen des alten Clients. Fremd-Cache und persönliche Einträge blieben erhalten. |
| PASS | Sicherung und Altdaten | Vorhandene 11.1-Stiftzüge migriert. Unabhängige Striche aus zwei Tabs gespeichert. Import Schema 5 abgebrochen und dann bestätigt. Schema 7 erfolgreich wiederhergestellt. |
| PASS | Build und Paket | JavaScript-Syntax, Manifest-/Iconintegrität, Übereinstimmung der Offline-Assetliste mit dem Einstieg, neu generierter modularer und Standalone-Einstieg. |
| PARTIAL | Accessibility | Benannte Bedienelemente, Escape, Tastatur-Versauswahl und Fokuswege geübt. Vollständige Screenreader-Abnahme und alle Kontrastkombinationen stehen aus. |
| PARTIAL | Datenintegrität und Last | Prüffälle für einzelne Migrationen, große Werke, Cachewechsel und zwei Tabs. Keine vollständige Crash-/Quota-Kampagne. Textnotizen in gleichzeitig geöffneten Tabs nutzen weiterhin die bisherige Speicherung. |
| PARTIAL | Drive | Abgelaufenes Token, simuliertes HTTP 401, Rücksetzen beim Kontowechsel und ausbleibende automatische Übertragung geprüft. Reales Konto und automatischer Abgleich fehlen. |
| BLOCKED | Physischer Stift, reale Mobil-/Desktopinstallation, OAuth-Gesamtstrecke | Geräte und ein eingerichteter OAuth-Client standen in dieser Umgebung nicht zur Verfügung. |
| NOT TESTED | Firefox/WebKit, native Pakete und Store | Die geprüfte Browser-Engine war Chromium. APK, AAB und EXE wurden nicht erstellt. |

## Geräte- und Grenzwertmatrix

Alle Größen sind CSS-Pixel. Unter 900 Pixel Breite öffnet sich die kompakte Palette. In der Seitenansicht bezeichnet „Abstand“ den horizontalen Abstand zwischen Seitenviewport und Werkzeugleiste, sonst den vertikalen Abstand zwischen Scrollfläche und Palette. Null bedeutet direkt aneinandergrenzende Bereiche.

| Viewport | Öffnungszustand | Dockhöhe in px | Abstand in px | Überbreite der App in px | Ergebnis |
|---|---|---:|---:|---:|---|
| 320 × 568 | Kompakt | 110 | 0.0 | 0 | PASS |
| 360 × 640 | Kompakt | 110 | 0.0 | 0 | PASS |
| 393 × 850 | Kompakt | 110 | 0.0 | 0 | PASS |
| 412 × 915 | Kompakt | 110 | 0.0 | 0 | PASS |
| 568 × 320 | Kompakt | 110 | 0.0 | 0 | PASS |
| 640 × 360 | Kompakt | 110 | 0.0 | 0 | PASS |
| 850 × 393 | Kompakt | 110 | 0.0 | 0 | PASS |
| 915 × 412 | Seitlich erweitert | 330 | 28.0 | 0 | PASS |
| 768 × 1024 | Kompakt | 110 | 0.0 | 0 | PASS |
| 800 × 1280 | Kompakt | 110 | 0.0 | 0 | PASS |
| 1024 × 768 | Seitlich erweitert | 686 | 38.0 | 0 | PASS |
| 1280 × 800 | Seitlich erweitert | 718 | 42.0 | 0 | PASS |
| 1366 × 768 | Seitlich erweitert | 686 | 42.0 | 0 | PASS |
| 1440 × 900 | Seitlich erweitert | 745 | 42.0 | 0 | PASS |
| 1920 × 1080 | Seitlich erweitert | 745 | 42.0 | 0 | PASS |
| 2560 × 1440 | Seitlich erweitert | 745 | 42.0 | 0 | PASS |
| 759 × 850 | Kompakt | 110 | 0.0 | 0 | PASS |
| 760 × 850 | Kompakt | 110 | 0.0 | 0 | PASS |
| 761 × 850 | Kompakt | 110 | 0.0 | 0 | PASS |
| 898 × 850 | Kompakt | 110 | 0.0 | 0 | PASS |
| 899 × 850 | Kompakt | 110 | 0.0 | 0 | PASS |
| 900 × 850 | Seitlich erweitert | 745 | 28.0 | 0 | PASS |
| 901 × 850 | Seitlich erweitert | 745 | 28.0 | 0 | PASS |

## Zeitmessungen

Median aus drei frischen Kontexten je Version, identische lokal bereitgestellte Johannes-JSON und gleicher Desktop-Viewport. Zeit vom Navigationsaufruf bis zur Bereitschaft bzw. bis zum sichtbaren Vers. Buchsatz umfasst das vollständige Buch. Zoom misst fünf programmatische Zoom-/Pan-Schritte. Die Messung erfasst Browserzeit und enthält Scheduler- und Prüf-Overhead.

| Vorgang | 11.1 in ms | 12.1 RC in ms |
|---|---:|---:|
| App öffnen | 126.4 | 110.3 |
| Studium öffnen | 3.1 | 11.3 |
| Wortsuche in Johannes | 10.3 | 9.9 |
| Buchsatz Johannes | 336.9 | 341.9 |
| Zoom/Pan-Sequenz | 1.3 | 1.5 |

Der Wechsel ins Studium dauerte in dieser Stichprobe länger. Der vollständige Buchumbruch bleibt die teuerste synchrone Operation. Bei sehr langen Werken ist eine unterbrechbare Paginierung weiter sinnvoll. Die Heap-Ausgabe des Headless-Browsers war gerundet. Eine physische Stiftlatenz, stabile FPS oder ein belastbarer Speichervergleich lassen sich daraus nicht ableiten.

## Reproduzieren

Im Quellordner ausführen. Python 3.12 und Node stehen im hier geprüften Setup bereit.

```sh
python tools/build.py --standalone Sola-Scriptura-12.1.html
python tests/check_assets.py
python -m pip install playwright
python -m playwright install chromium
python tests/run_review.py --output _qa
```

Ein vorhandenes Chromium lässt sich mit der Umgebungsvariable `BROWSER_EXECUTABLE` auswählen. Der optionale Parameter `--private /pfad/zur/sammlung.json` aktiviert zusätzlich den lokalen Test für die bekannte private Sammlung. Es werden ausschließlich Zählwerte im privaten Testergebnis ausgegeben. Für den Benchmark `python tests/benchmark.py --base /pfad/zur/11.1 --book /pfad/zu/John.json` verwenden. Ohne Buchdatei setzt der Benchmark einen synthetischen Text ein.

Die Baseline-Screenshots mit `before-` zeigen die modulare 11.1. `v12-standalone-393.png` zeigt den lokalen CSS-Vorversuch. `rc-standalone-393.png` zeigt den Release-Kandidaten auf derselben Passage. Die Aufnahmen in dieser Übergabe enthalten lokale Bibelauszüge und synthetische Studieninhalte. Die ursprünglichen Referenzbilder des Auftragspakets gehören separat zum Eingangsmaterial.
