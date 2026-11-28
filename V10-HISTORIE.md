# Version 8.0 – Wortgenaue Annotationen

Neues Modul `src/annotations.js` und `src/annotations.css`. Die ursprünglichen Vektorpunkte bleiben in `ink6` erhalten. Zusätzlich werden pro Strich Textbereiche mit Werk-/Versschlüssel, Originaltext, Zeichenoffsets und Zitat gespeichert; mehrere Verse können zu einem Strich gehören. Die Ausgabe wird anhand von DOM-Ranges je Zeile neu aufgebaut. Bei abweichendem Originaltext erfolgt keine automatische Projektion. Explizite Werkzeuge: Marker, Unterstrich, Welle, Kreis, Freihand. Andere Stifte erkennen einfache horizontale Linien und geschlossene Formen heuristisch. Handschrift bleibt als Vektor-Notiz verfügbar. Alte Stiftzüge werden nicht automatisch neu zugeordnet; sie bleiben am ursprünglichen Vers abrufbar und im identischen Buchlayout sichtbar. Einzelne ältere Stiftzüge können über „Wörter zuordnen“ manuell mit einem eindeutigen Textausschnitt im betreffenden Vers verbunden werden. Sicherungsformat bleibt kompatibel (Schema 7 mit optionalem Feld `semantic`). Vor Update eine Komplettsicherung erstellen.

## Teststand
Chromium isoliert via Playwright mit HTML-Injektion, lokalen Bibelauszügen und simuliertem localStorage: Marker auf Anfang, Kreis, Unterstrich, Freihand-Klassifikation, mehrere Verse, A4/einspaltig/24px/200% Zoom, Desktop-Wechsel und mobile Textbreite bei geöffneten Notizen. Keine JavaScript-Fehler in diesen Tests. Testpfade: `tests/`. Build mit `python tools/build.py`, dann Tests ausführen (Playwright und Chromium erforderlich). Die Dateinavigation war in der Testumgebung gesperrt, daher keine echte PWA-Installation/Offline-Persistenz oder S-Pen-Hardwaretests. Wellenlinie, Randfälle der Erkennung, alte Sicherungsdateien und sämtliche Dokumenttypen benötigen weitere Tests. PWA-Cache aktualisiert; nicht veröffentlicht.

---

# Wort & Licht 7.0 – Studienbibliothek

Erweiterung von V6. Ziel: gemeinsame lokale Lese-, Studien- und Handschrift-Engine für Bibeln, Bekenntnisse und theologische Werke. Keine Registrierung, kein eigenes Backend und keine Cloud-Synchronisation. Die drei Beispielwerke sind **selbst formulierte Studienfragen, keine historischen Originaltexte**. Die alte persönliche Bekenntnisdatenbank war nicht verfügbar.

## Start / GitHub Pages

1. ZIP entpacken. Alle Inhalte des Ordners (index.html, manifest.webmanifest, sw.js, Icons, src usw.) in ein neues Repository kopieren.
2. Auf GitHub unter Settings → Pages → Build and deployment „Deploy from a branch“, `main`, `/ (root)` auswählen. Alternativ GitHub Actions konfigurieren. Bei öffentlichen Repositories ist der ausgelieferte Code lesbar. Nur öffentlich nutzbare Texte hochladen. Persönliche Daten/Backups niemals in das Repository legen.
3. Die von GitHub angezeigte HTTPS-Adresse öffnen. Nach vollständigem Laden der App und Registrierung des Service Workers auf Android im Chrome-Menü „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen. Auf Windows in Chrome oder Edge entsprechend installieren. Bei einer neuen Version den Cache-Namen in sw.js erhöhen.
4. Unter Offline die gewünschten Bibelversionen herunterladen. Online-Verfügbarkeit und Lizenz der Quellen prüfen. Ein vollständiger Buch-Download wird erst bei passender Kapitelanzahl und nichtleeren Kapitelarrays gezählt; dies ist keine vollständige Vers-für-Vers-Validierung.
5. Persönliche Werke als JSON importieren. Bibliothek und Bibeltexte werden in IndexedDB gespeichert; die V6-Notizen, Einstellungen und Stiftzüge nutzen weiterhin localStorage. Regelmäßig Komplettsicherung exportieren. Browserdaten sind an den Origin gebunden, können gelöscht werden und werden nicht automatisch zwischen Geräten oder vom file://-Test in die gehostete App übertragen.

Für einen lokalen Test: `python -m http.server 8000` im Paketordner; dann `http://localhost:8000/` öffnen. Die einzelne HTML-Datei eignet sich für einen Funktionstest, ist aber keine installierbare PWA. Service Worker benötigen HTTPS oder localhost.

## Importvertrag

`examples/importvorlage.json` zeigt das Format. Wurzel `works` (auch Array oder einzelnes Werk möglich). `chapters`, `sections` und optionale `subsections`/`children` werden in Lesereihenfolge verarbeitet. Texte sind plain text; HTML wird nicht interpretiert. Abschnitte brauchen stabile IDs. Die V6-Anker verwenden interne, 1-basierte Kapitel-/Abschnittspositionen. Deswegen wird eine geänderte Ausgabe mit derselben Werk-ID abgelehnt: Änderungen benötigen eine neue ID, damit die bisherigen Notizen nicht an falschen Abschnitten erscheinen. Keine automatische Migration zwischen Editionen.

Bibelreferenzen: kanonisch `Rom:3:24` oder deutsche Einzelversangaben wie `Römer 3,24`. Nicht erkannte Referenzen bleiben sichtbar. Bereiche, komplexe Verslisten und automatische Texterkennung sind noch nicht vollständig implementiert. Verweise werden über ein Vorschaufenster und einen Sprung zur Bibel geöffnet. Kapitelvergleich: manuelle Auswahl eines zweiten Werkes; keine automatische Textalignierung.

Für SQLite: `python tools/sqlite_to_library.py alte.sqlite --query-file examples/sqlite_mapping.sql --output werke.json`. **SQL-Datei vorher an das tatsächliche Tabellenschema anpassen.** Das Werkzeug öffnet die Datenbank schreibgeschützt und exportiert über explizite Aliasse. Keine automatische Erkennung beliebiger SQLite-Datenbanken. Das JSON anschließend in die App importieren.

## Architektur

- `src/legacy.js` / `src/legacy.css`: bisherige Bibel-, Layout-, Studien-, Stift- und Speicherfunktionen V6.
- `src/library.js` / `src/library.css`: Dokumentadapter, Import, lokale Bibliothek, Suche, Abschnittsvergleich, Verweis-Vorschau, Rückverweise, Download-Status, Sicherung.
- `src/shell.html`, `src/start.js`: Shell und Start.
- `tools/build.py`: reproduzierbarer HTML-Build (PWA-Einstieg und separate Standalone-Datei), ohne npm.
- `sw.js` / `manifest.webmanifest`: Offline-Shell und Installierbarkeit. Datenbank bleibt außerhalb des Shell-Caches.

V7 ist bewusst noch klassisches JavaScript, damit die getesteten V6-Funktionen nicht bei einem vollständigen Framework-Umbau verloren gehen. Nächster Schritt: dokumentierte TypeScript-Schnittstellen, separater Daten-/Notizdienst, IndexedDB-Migration der Stiftzüge, modulare Komponenten (React optional), automatische Regressionstests. Native Android-Funktionen später über Capacitor, Windows über Tauri; aktuell keine APK, AAB oder EXE enthalten.

## Teststand und offene Punkte

Isolierter Chromium-Test mit eingesetztem HTML und simuliertem lokalem Speicher: Bibliotheksansicht, Suche, Abschnittsauswahl, Vergleich, Notiz speichern, Zeichnen mit Maus, Stiftzug im Abschnittsstudium, Bibelstellen-Sprung. JavaScript-Syntaxprüfung. Lokale HTTP-Navigation ist in der Testumgebung administrativ gesperrt; Service-Worker-Lifecycle, echtes IndexedDB-Persistieren nach Neustart, PWA-Installation und externe Bibel-Downloads sind deshalb nicht abschließend getestet. Physische S-Pen-Druckstärke, Palm rejection, Android- und Windows-Builds, Volltextsuche über alle offline installierten Bibeln, große Bibliotheksdateien und PDF-Druck müssen separat geprüft werden.

Weitere Premium-Ziele: Lasso, native Handschrifterkennung/OCR, unabhängige Notizbücher und Synchronisation; noch nicht implementiert. Die App enthält keine vollständige lizenzierte CLeVer-/Elberfelder-CSV-Datenbank. Lokale Speicherlimits berücksichtigen, besonders bei sehr vielen Stiftzügen. Vor Store-Veröffentlichung Quellen- und Rechteprüfung sowie Datenschutz und echte Gerätetests durchführen.

## Edition 9.1 – Stiftstudio & Fingerbedienung
- Stiftpalette unten links; grafische Werkzeuge, individuelle Farbe/Breite je Werkzeug, drei unabhängige Favoriten.
- Finger: Scrollen, Markieren (direkt antippen/überstreichen), Auswahl (erst Wörter, danach Werkzeug und Anwenden), Zeichnen. Zwei Finger zoomen mit Mittelpunktanker, auch bei geöffnetem Stiftstudio. S Pen benutzt weiterhin den bisherigen Stiftpfad.
- Benachbarte gleichartige Finger-Markierungen werden im selben Vers zu einem Textbereich vereinigt. Nicht benachbarte Wörter bleiben getrennte Bereiche. Textanker bleiben übersetzungsspezifisch.
- Lesemodus: Vers antippen ohne Notizdialog; Lesemenüs ausblendbar. Stiftpalette bleibt erreichbar.
- Tests: `python tests/test_touch.py` und `python tests/test_annotations.py` (Playwright, Chromium unter /usr/bin/chromium, lokale Auszüge). Echte Samsung-/S-Pen-Geräte und PWA-Update noch nicht geprüft. Zoomanker an Scrollgrenzen ggf. eingeschränkt.
- Vor Update Komplettsicherung erstellen. Die separate HTML-Datei kann je nach Browser einen anderen lokalen Speicher verwenden.

## Edition 10 — Bekenntnisbibliothek
Importadapter erhält Originaltext, Revision, Quellenpositionen und Referenzmetadaten. Treffer werden seitenweise mit Hervorhebung angezeigt. Abschnittseditor schützt vorhandene Stiftzüge durch eine neue Ausgabe. Das private Datenpaket ist separat; keine vollständigen Bekenntnistexte im öffentlichen App-Paket. `tests/test_creeds.py` akzeptiert die Import-JSON als Argument; benötigt Chromium und Playwright sowie die gebaute Standalone-HTML im Elternverzeichnis.
