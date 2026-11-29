# Review der Sola-Scriptura-Studienbibliothek

## Ergebnis

Der Kandidat ist für den persönlichen Gerätetest auf Smartphone, Tablet und Laptop vorbereitet. Der nachgestellte Palettenfehler ist behoben. Beim Referenzfall Johannes 1 auf 393 × 850 CSS-Pixeln maß die Repository-Fassung 470,47 Pixel, die mitgelieferte lokale v12 296 Pixel und der neue kompakte Zustand 110 Pixel. Der Lesebereich verfügt jetzt über 740 Pixel. Am Anfang der Testpassage blieb die Y-Position des ersten Verses beim Öffnen unverändert.

## Ausgangsbasis

Die SHA-256-Prüfung des gesamten Übergabearchivs war erfolgreich. Der ausgecheckte Remote-HEAD war `c045a3e6b224db08c39ef87407b144a8146a5180`. Der öffentliche Pages-Endpunkt antwortete beim Abruf mit HTTP 200. Die modulare 11.1-Kopie stimmte bei App-Einstieg, Service Worker und Laufzeitmodulen mit dem Repository überein. Abweichungen betrafen Workflow, Dokumentation, Konverter/Beispiele, Build, Icons und Tests. Die bisherigen isolierten Tests wurden auf echte HTTP-Navigation und native Browserspeicher umgestellt. Die gelieferten Logo-Icons sind integriert.

## Befunde und Entscheidungen

| Befund | Ursache | Änderung und Nachweis |
|---|---|---|
| Die mobile Palette bedeckte große Teile der Seite. | Eine einzige umfangreiche Werkzeugansicht und konkurrierende Media Queries bestimmten die Höhe. | Drei explizite Zustände. Auf schmalen Screens stehen Dokument, Palette und Navigation in eigenen Layoutzeilen. Die Werkzeug- und Farbstreifen sind horizontal bedienbar. Die Matrix misst getrennte Bereiche und kontrolliert die Bedienbarkeit. |
| Bei langen Abschnitten ging Text am Spaltenende verloren. | Die Paginierung verschob ausschließlich vollständige Textblöcke. | Überlange Abschnitte werden an passenden Wortgrenzen oder bei langen Einzelwörtern an Zeichenpositionen geteilt. Textanker verwenden die Position im vollständigen Abschnitt. Der synthetische Langtext belegte 16 Seiten. Die Zeichenfolge ließ sich vollständig rekonstruieren. |
| Ein Abbruch oder zweiter Finger konnte eine Auswahl hinterlassen. | Die Rücknahme erfasste nur einen Auswahlmodus. Stift-Ereignisse mit leerer Liste zusammengefasster Bewegungen wurden übersprungen. | Beide Auswahlmodi stellen den Ausgangszustand wieder her. Abbruch und Capture-Verlust verwerfen den Entwurf. Tatsächliche CDP-Gesten und eine emulierte Stifteingabe sind in den Tests enthalten. |
| Große Handschriftsammlungen mussten bei jeder Änderung als Gesamtobjekt in localStorage passen. | Historische Speicherung des gesamten Arrays. | Eine Transaktion übernimmt vorhandene Striche unter stabilen IDs. Danach werden geänderte IDs geschrieben. Unabhängige Änderungen in zwei gleichzeitig offenen Tabs blieben im Test erhalten. Gleichzeitige Änderungen am selben Objekt sind eine Grenze. |
| Offline-Cache und Update betrafen weitere Apps auf derselben Origin. | Globale Präfixe und automatische Sofortaktivierung. | Cache pro Scope und Version, Aktivierung nach Schließen der bisherigen Clients. Alter Cache anderer Apps bleibt erhalten. Neustart mit geschlossenem Browser, wartender Update-Worker und erneute Aktivierung wurden geprüft. |
| Bibel-Suite-Artikel und Konverterausgaben konnten nur nach Handarbeit gelesen werden. | Die lokale Bibliothek erwartete vorwiegend hierarchische Werk-JSON. | Formatadapter übernehmen bekannte ConfConv-Strukturen und veröffentlichte WXR-Texte. Export, Suche, Bearbeitung, Studienansicht und Buchsatz arbeiten mit derselben Werk-ID. |
| Suchen und Notizen gingen im Arbeitsablauf schwer wieder aufzufinden. | Die Navigation speicherte wenig Kontext. | Gespeicherte Suchanfragen, Verlauf, Notizbücher, Tags, Quellen- und Zeitfilter, Sprung zur Quelle, Browserverlauf und direkte Stellen-URLs. |

## Architektur und Daten

Die bewährten klassischen Skripte bleiben ohne Frontend-Buildabhängigkeit lauffähig. `legacy.js` enthält Bibelmodell und Buchsatz. `annotations.js` projiziert semantische Bereiche auf die aktuelle Darstellung. `pen-dock.js` verarbeitet Zeigereingaben und Presets. `reader-tools.js` steuert die Ansichten. `site-works.js` transformiert externe Inhalte. `personal-store.js` verwaltet die transaktionale Stiftspeicherung und Wiederherstellung. `collection.js` stellt gemeinsame Notizfilter bereit. Bestehende globale Erweiterungen werden teilweise weiterverwendet. Eine weitere Extraktion kann nach den Gerätetests erfolgen.

Die vorhandene Datenbank `wort-licht-bibel` und ihr Store `books` bleiben erhalten. Werke liegen unter `wl7:library`, Striche unter `wl12:stroke:<id>`. Textmarkierungen behalten Ausgabe, Stellenschlüssel, Zitat, vollständigen Kontext und UTF-16-Zeichenbereich. Freie Handschrift behält ihre Geometrie im ursprünglichen Layout. Bei verändertem Umbruch zeigt die Studienansicht die Originalhandschrift am zugeordneten Vers. Persönliche Textnotizen und Einstellungen verwenden weiterhin bestehende `wl_`-Schlüssel. Ein Schema-7-Backup enthält persönliche Daten und Werke. Bibelmodule werden geräteweise geladen.

## Update, Sicherung und Betrieb

1. Auf dem bisherigen Gerät die lokale Komplettsicherung aus **Einstellungen** exportieren.
2. Für den lokalen Test den Quellordner über HTTP starten. Eine einzelne HTML-Datei ist ein separater Funktionstest. Browserprofile, Domainwechsel und Dateiansichten können unterschiedliche Datenbestände verwenden.
3. Auf derselben Origin übernimmt der erste Start vorhandene Stiftzüge in einer Transaktion. Der bisherige localStorage-Eintrag bleibt als Altbestand erhalten. Neue Striche liegen in IndexedDB. Für den Wechsel auf ein anderes Gerät eine aktuelle Komplettsicherung exportieren.
4. Eine Sicherung in **Einstellungen** importieren und das Ersetzen bestätigen. Bibelmodule separat importieren oder laden. Bei einem Update alle Fenster der App schließen und erneut öffnen.
5. Für einen Rückwechsel zu 11.1 zuvor eine neue Komplettsicherung erstellen. 11.1 liest neue IndexedDB-Stiftzüge erst nach dem Rückimport der Sicherung. Neue Darstellungsfunktionen erfordern 12.1.
6. Das Repository enthält einen Pages-Workflow für freigegebene Änderungen an `main`. Eine Vorschau lässt sich lokal starten. Der Review-Branch wird separat beurteilt.

## Offene Abnahme und priorisierte Roadmap

| Priorität | Nächster Schritt | Abnahmekriterium |
|---|---|---|
| P0 Gerät | S25 Ultra mit physischem S Pen, Tablet und Windows-Laptop. Standalone-PWA, Bildschirmtastatur, Safe Areas und Android-Zurück prüfen. | Randhandschrift, Handballenauflage, zwei Finger, Versauswahl und letzter Vers funktionieren auf der jeweiligen Hardware. |
| P0 Barrierefreiheit und Betrieb | TalkBack, NVDA, Kontraste aller importierten Farbkombinationen, Firefox/WebKit und Speicherknappheit auf Geräten prüfen. | Relevante Ansichten lassen sich vorlesen und ohne Zeigegerät bedienen. Wiederherstellung bleibt nach Strom-/Browserabbruch und vollem Speicher kontrollierbar. |
| P1 Daten | Editionsbezogene Verslisten und Quellen-/Rechtenachweise je Modul, exakte Verszählungsvergleiche, weitere ConfConv-Rich-Varianten anhand echter Quelldateien. | Vollständigkeitsstatus jeder Ausgabe ist nachvollziehbar, Abweichungen bleiben sichtbar. |
| P1 Sync | Manuellen Drive-Backupablauf mit echtem OAuth-Client prüfen. Für automatischen Abgleich Objektänderungsprotokoll, Geräte-ID, Basisrevision, Löschmarken, idempotente Wiederholung und Konfliktauflösung ergänzen. | Zwei getrennte Geräte ändern dieselbe Notiz offline. Beide Fassungen bleiben nach einem unterbrochenen und wiederholten Abgleich erhalten. Private Werke werden nur nach ausdrücklicher Auswahl übertragen. |
| P2 Stift und Redaktion | Lasso, Skalieren/Umfärben, explizite Neuverankerung an einer anderen Ausgabe, eigene OCR-Pipeline sowie weitere Importadapter. | Originalvektoren und Quelltext bleiben rekonstruierbar. Jede Übernahme kann geprüft und zurückgenommen werden. |
| P2 Auslieferung | Plattformadapter für Windows und Android, Dateiöffnen/Teilen, signierte Builds, Play-Store-Anforderungen und Releaseprüfung. | Installations-, Update- und Wiederherstellungstest auf Originalgeräten. |

Für Google Drive verwendet der vorhandene Code den manuellen Zugriff auf den App-Datenbereich. Die Web-Client-ID wird vor Ort eingetragen, das Zugriffstoken bleibt im Arbeitsspeicher. Bei Kontowechsel wird die lokale Dateiliste geleert. Der Testbericht unterscheidet simulierte Fehlerfälle vom ausstehenden Kontotest. [Google Drive App-Daten](https://developers.google.com/workspace/drive/api/guides/appdata) · [Google OAuth-Tokenmodell](https://developers.google.com/identity/oauth2/web/guides/use-token-model)

Es gibt keine zusätzliche Laufzeitbibliothek. Die Browsertests nutzen Python Playwright und Chromium. Für den hier verwendeten Headless-Testbrowser diente die Chromium-Distribution von Sparticuz als Testwerkzeug. Diese Pakete werden nicht mit der Webapp ausgeliefert. Lizenzdateien des Projekts sind enthalten.
