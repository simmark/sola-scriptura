# Sola Scriptura 14.0 – Testbericht zum induktiven Studienmodus

**Stand:** 30. November 2026

**Basis:** `feature/v13-verse-focus` bei `a42213c90a1bcbff6675bc429872d90946b9c284`

**Übergabe:** `feature/v14-inductive-study`

**Testumgebung:** Playwright/Chromium mit echten Maus- und Touch-Eingaben im Browser und emulierten Pen-Pointer-Ereignissen über das Chrome DevTools Protocol.

| Prüfung | Ergebnis |
| --- | --- |
| Psalm 2 im Desktop-Layout, 1440 × 960 | Symbol mit Maus über mehrere Wörter und Verse gesetzt. Zusätzliches Symbol mit Pen-Ereignissen am selben Wort gesetzt. Eigenes Freihandsymbol gezeichnet, gespeichert, angewendet sowie als Symbolbibliothek exportiert und erneut importiert. |
| 1. Petrus 5 auf 393 × 852 und 820 × 1050 | Symbolmarkierung per Touch, Farbe unter dem Text, Kapitelthema und Vergleich geprüft. Zwei Palettenzeilen, kein horizontaler Seitenüberlauf. |
| Schrift- und Layoutwechsel | Psalm 2 in der Folge 18 → 14 → 17 → 18 mit A5, A4, Doppelseite, Einzelseite und Fließtext. Die gespeicherten Wortanker und Handschriftdaten blieben identisch und die Symbole wurden jeweils neu auf dem Text platziert. |
| Studienablauf | Kapitelthema und Abschnittsüberschrift, W-Frage, nummerierte Beobachtung, Gegensatz, Anwendung, persönlicher Kommentar und Parallelstellen. Bestätigte Suchtreffer gespeichert, Themenliste bearbeitet und zur Quelle zurückgesprungen. |
| Sichtprüfung der Exporte | PDF für Psalm 2 in A5 und 1. Petrus 5 in A4 gerendert. PNG in 300 dpi, JPEG und SVG für Psalm 2 im Browser und als Bild geprüft. Symbole auf dem Wort, Originalhandschrift im Anhang, Referenztitel, Kommentare und Listeneinträge waren sichtbar. |
| Lokale Daten | Offline-Neuladen bei geblocktem Netzwerk, Projektisolation, Komplettsicherung und Wiederherstellung, editierbares JSON-Studienpaket im frischen Profil, Symbolbibliothek-Rundlauf. |
| Bestehende Funktionen | Vollständige Regression mit 21 Testsuiten. Enthält Verse Focus, Maus- und Touchgesten, Offline-Update, Migration alter Sicherungen, linke/rechte Randspalten, Bibliothek, Glaubensbekenntnisse, SQLite und simulierte Cloud-Flows. |
| Standalone-HTML | Separater Browserlauf über `file://` mit dem Psalm-2-Studienworkflow. PWA-Installation und Service Worker über den modularen HTTP-/HTTPS-Einstieg. |

Die Markierlogik lässt Klicks auf Randverweise zur Vorschau durch. Im Symbolmodus leuchtet nur die gewählte Textauswahl auf. Beim Export entfernt die App die Auswahlfarbe des aktiven Verses. Das Ergebnis wurde anschließend erneut als PDF, PNG, JPEG und SVG kontrolliert.

## Technische Grenzen

- S-Pen-Hardware auf einem Galaxy-Gerät und Installation auf iOS/Safari wurden hier nicht mit physischen Geräten geprüft. Der getestete Stiftpfad verwendet Chrome-Pen-Ereignisse samt Druck, die Touchprofile native Playwright-Gesten.
- Die Suche nach Wortformen verwendet eine einfache deutsche Wortstamm-Heuristik. Strong-Treffer setzen vorhandene lokale Wortdaten und eine passende deutsche Textstelle voraus. Pronomen und Synonyme werden zur manuellen Prüfung angeboten. Eine eigene Grundtext-Ausrichtung wurde nicht ergänzt.
- Für eine durchgängige Suche in der gesamten Bibel müssen die Bücher der gewählten Übersetzung verfügbar sein. Fehlende Bücher und die Obergrenze von 500 sichtbaren Treffern werden angezeigt.
- Der vektorbasierte SVG-Seitenexport verwendet `foreignObject` für die Typografie. Die Vektorpfade sind eingebettet. Browser öffnen die Seiten direkt, während manche Grafikprogramme eingebettetes HTML nur eingeschränkt darstellen.
- Freie Handschrift verwendet im unveränderten Koordinatenraum ihre Originalposition. Bei abweichendem Layout bleibt sie versgebunden zugänglich und erscheint im Export im Anhang.
- Die bestehende Google-Drive-Sicherungsarchitektur wurde mit der simulierten Cloud-Regression geprüft. Ein echter Google-Kontozugriff war dafür nicht erforderlich.

## Reproduktion

```sh
python tools/build.py --standalone /tmp/Sola-Scriptura-14.0.html
python tests/check_assets.py
python tests/run_review.py --output /tmp/sola-scriptura-14-review
python tests/test_inductive.py --standalone /tmp/Sola-Scriptura-14.0.html
```

Die Übergabe enthält Browser-Screenshots, renderbare PDF- und Bilddateien, das Testprotokoll als JSON und das editierbare Beispielprojekt. Alle im Review verwendeten Studiennotizen sind Testdaten.
