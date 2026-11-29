# Sola Scriptura — Studienbibliothek 11.1

Bibel lesen · verstehen · bewahren. Entwicklungsstand: V11 mit neuem Branding.

**Proprietäre Software. Keine Open-Source-Lizenz.** Siehe `LICENSE.txt`. Keine privaten Glaubensbekenntnisse, persönlichen Notizen, Zugangsdaten oder vollständigen Bibeldaten in diesem Repository veröffentlichen. Rechte der jeweiligen Textausgaben und Datenlieferanten gesondert prüfen.

## GitHub Pages
Empfohlen: privates Repository `simmark/sola-scriptura`. Bei GitHub Free erfordert Pages in der Regel ein öffentliches Repository; bei Pro kann das Repository privat bleiben, die Website ist trotzdem öffentlich. HTML/CSS/JS im Browser bleiben technisch auslesbar. In Settings → Pages → Source **GitHub Actions** auswählen. Der mitgelieferte Workflow veröffentlicht ausschließlich die App-Dateien, keine Tests, Werkzeuge oder persönlichen Daten. Bei Bedarf Workflow manuell starten. Die voraussichtliche Adresse lautet https://simmark.github.io/sola-scriptura/ . Noch nicht live veröffentlicht. Vor öffentlichem Betrieb Textrechte, Impressum, Datenschutz und OAuth-Konfiguration prüfen.

## Migration
Vor dem Umzug Sicherung exportieren. Bisherige Storage-IDs und Backup-Schemata bleiben erhalten, aber ein neuer Hosting-Origin braucht einen Import der Sicherung. Google Drive verwendet weiterhin die bisherigen Dateinamen zur Kompatibilität. Bibeldownloads separat neu laden.

## Bedienung und technische Hinweise (V11-Basis)

## Start
- Standalone HTML zum Testen; für Installation und Google Drive die PWA unter HTTPS hosten.
- GitHub Pages: Inhalte dieses Ordners (einschließlich `src`, `sw.js`, `manifest.webmanifest`, Icons und `.nojekyll`) in den Veröffentlichungsordner kopieren. Nicht nur `index.html` hochladen.
- Vor Update Komplettsicherung V10 exportieren. Gleiche Hosting-Origin und derselbe Browserprofil behalten normalerweise den lokalen Speicher; bei Änderung der Origin importieren. Die Bibeltext-Caches sind nicht Teil der persönlichen Sicherung.
- Bekenntnisse-Import-v10.json separat lokal importieren; nicht ohne Lizenzprüfung öffentlich hosten.

## Bedienung
- Buchmodus → Stiftpalette öffnen. Marker/Linie/Welle/Kreis wählen; Modus „Markieren“: Wörter per Mausklick, Touch oder Ziehen markieren. Im Modus „Auswahl“ Wörter einzeln wählen und Werkzeug anklicken (automatisches Anwenden) oder „Anwenden“ wählen. Auswahlgenauigkeit Wörter/Zeichen. Angrenzende gleichartige Markierungen werden wie bisher zusammengeführt.
- Scrollen: per Mausrad vertikal, Shift+Rad horizontal, Ziehen im Modus Scrollen. Strg+Rad vergrößert am Mauszeiger. Links/Mitte/Rechts und 100% in Palette. S Pen behält native Zeichenpipeline.
- Desktop ab 900 px: rechte Werkzeugleiste mit reservierter Inhaltsbreite. Doppelseiten werden bei 100% gemeinsam eingepasst. Bei stärkerem Zoom horizontal verschieben. Mobil bleibt eine kompakte untere Palette, die beim Lesen geschlossen werden kann.

## Offline
- Download-Center: Bibeln vollständig laden und Speicherstatus prüfen. Dauerhaften Speicher anfragen. PWA-Shell v11 wird versionsweise gecacht; der Cache wird erst nach erfolgreicher Installation eines neuen Service Workers ersetzt. Beim ersten Start Internet erforderlich. Browser kann Daten dennoch löschen. Exportiere regelmäßig Sicherungen.
- Tatsächlicher Offline-Start auf gehosteter App noch nicht geprüft; `tests/test_offline.py` ist für einen lokalen Browser mit erlaubter Navigation vorgesehen.

## Google Drive (optional, erste Stufe: versionierte Sicherungen)
1. Google Cloud Console: Projekt erstellen, Drive API aktivieren, OAuth-Zustimmungsbildschirm konfigurieren (Testnutzer hinzufügen, solange Teststatus).
2. OAuth Client-ID Typ Webanwendung erstellen; unter autorisierten JavaScript-Ursprüngen z.B. `https://DEIN-NAME.github.io` eintragen (kein Repository-Pfad). Für Entwicklung ggf. localhost mit Port. Kein Client-Secret in JavaScript.
3. App auf derselben Origin öffnen → Einstellungen → Google Drive · Sicherungen. Web-Client-ID eingeben, Verbindung vorbereiten, mit Google verbinden. Gleiche Cloud-App und gleicher Google-Account auf jedem Gerät verwenden.
4. Sicherung hochladen erstellt eine neue Datei im privaten App-Datenbereich (`drive.appdata`). Vorhandene Sicherungen werden nicht überschrieben. Sicherungen anzeigen → Eintrag herunterladen → in Einstellungen per Komplettsicherungsimport nach vorherigem lokalem Backup wiederherstellen. Die Wiederherstellung ersetzt die persönlichen Daten; sie führt nichts zusammen.
5. Google-Zugriffstoken nur im RAM; bei Ablauf neu verbinden. Kein zusätzlicher App-Account, keine Serverkomponente. Die App lädt nur bei explizitem Upload persönliche Daten und importierte Werke hoch. Keine zusätzliche Ende-zu-Ende-Verschlüsselung. Google-Drive-Login und API-Transfer noch nicht mit echten Zugangsdaten getestet.

### Weiterentwicklung
Echter geräteübergreifender Offline-first-Abgleich benötigt revisionsbasierte Änderungen je Notiz/Markierung, eindeutige Geräte-IDs, Löschmarker, Konfliktanzeige für parallele Änderungen, Datenschemamigration und robusten Wiederanlauf. Kein blindes Last-write-wins kompletter JSON-Dateien. Für eine öffentliche App OAuth-Freigabe, Datenschutz und Datenrechte klären. Native Desktop/Android-Versionen benötigen eigene Login-Integration.

### Tests
- `python tests/test_desktop.py`: Maus-Klick, Auswahl zuerst, Seitenbreite vs. Palette, synthetische Doppelseite, horizontaler Zoom/Navigation, Einstellungsansicht.
- `python tests/test_touch.py`: Touch-Wörter, Favoriten, Farbe, Pinch-Zoom, freies Zeichnen, Versauswahl.
- `python tests/test_annotations.py`: Kreis, Linie, versübergreifende Marker und Umbruch.
- `python tests/test_creeds.py /PFAD/Bekenntnisse-Import-v10.json`: 25 Werke, 1441 Abschnitte, Suche, Korrektur und Referenzen.
- Alle vier Browser-Isolationstests bestanden. `test_offline.py` blockiert durch ERR_BLOCKED_BY_ADMINISTRATOR. Speicherung in Isolationstests simuliert. Kein reales S-Pen-/Google-Konto getestet.

## GitHub-Stand
Die App-Module und das PWA-Manifest wurden auf `main` übernommen. Die Original-Browserregressionstests befinden sich zunächst im lokalen v11.1-ZIP-Paket; der GitHub-Workflow prüft die JavaScript-Syntax und die statische PWA-Dateivollständigkeit. Die App-Icons wurden für den Transfer farbreduziert; das eingebettete Logo der Oberfläche blieb unverändert. Pages muss einmalig in den Repository-Einstellungen aktiviert werden. Vor Veröffentlichung die Hinweise zu Textrechten und Datenschutz beachten.
