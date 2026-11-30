# Sola Scriptura 13 · Daten und Austausch

## Was eine Markierung speichert

Jede Markierung hat eine stabile ID und eine Ausgabenkennung. Ein Ziel enthält den Stellenschlüssel `Buch:Kapitel:Vers` bzw. `Werk:Kapitel:Abschnitt`, die erfasste Quellzeile, einen Revisionsfingerabdruck und einen oder mehrere UTF-16-Bereiche. Start ist inklusiv, Ende exklusiv. Zitat, Präfix und Suffix ermöglichen das Wiederfinden nach einer eindeutigen Textverschiebung. Stimmt der Text wortgleich überein, gelten die ursprünglichen Zeichenpositionen auch bei Wiederholungen. Bei geänderter Ausgabe wird die Markierung nicht übertragen. Ein mehrdeutiger Anker bleibt unter „Zuordnung prüfen“ erhalten.

Die Wortgruppe wird über DOM-Range-Fragmente gezeichnet. Geschweifte Klammern, Pfeile und Wellen beziehen sich dadurch auf die aktuelle Zeile. Freihandzüge behalten Vektoren, Druckwerte, Farbe, Zeitpunkt und Zeichenkoordinaten. `groupId` verbindet Striche eines Gedankens. `inkGroup` verknüpft eine Form oder einen Kommentar mit der Gruppe. Ein Vers-Fokus fixiert den Besitzer des Strichs beim Öffnen. Die Originalgeometrie bleibt beim Verschieben, Skalieren und Umfärben erhalten. Diese Operationen ändern die Darstellung, nicht die Punkte.

## Lokaler Datenspeicher

| Inhalt | Speicher |
|---|---|
| Stiftzüge und Annotationen pro ID | IndexedDB `wort-licht-bibel/books`, Schlüssel `wl12:stroke:<id>` |
| Kommentare, Verweise und Studienausgaben | Derselbe Store, Schlüssel `wl13:object:<id>` |
| Bibeln, Werke, Einstellungen und bisherige Versnotizen | Vorhandene Schlüssel aus 12.1 |
| Unterbrochene Wiederherstellung | Journal `wl12:restore` |
| Originalseiten | Unverändertes Seitenbild und die zur Erzeugung eingefrorene SVG-Darstellung innerhalb der Studienausgabe |

Eine gefixierte Studienausgabe besitzt eine eigene Kopie der zum Bereich gehörenden Stift- und Kommentarobjekte, einschließlich neu verknüpfter IDs. Die bisherige Standardausgabe bleibt erhalten. In der persönlichen Ausgabe ist das Formatprofil gegen versehentliche Änderung gesperrt. Die Originalansicht zeigt den eingebetteten Rasterstand, sodass andere Fonts seinen Zeilenumbruch nicht verändern. Das PDF der aktuellen Ausgabe verwendet Browsertext und Vektoren. Der PDF-Druck des eingefrorenen Originals nutzt dessen Seitenbild.

## Editierbare Studienseiten

Das JSON-Format `sola-scriptura-study`, Schema 1, enthält `keys`, `strokes`, `objects` und `notes`. `layout` und `version` beschreiben zusätzlich eine exportierte Lesefassung. `objects` kann die Typen `comment`, `xref` und `edition` enthalten. Ein Beispiel liegt in `examples/studienseiten.json`. Querverweise besitzen `ownerKey` und `targets`, deren `start` / `end` die Felder `[Buch, Kapitel, Vers]` verwenden. Aktuell verwendet eine Verweisreihe dieselbe gewählte Bibelausgabe. Abweichende Verszählungen werden nicht automatisch harmonisiert.

Ein Import zählt neue Objekte, Dubletten und Konflikte vor der Übernahme. Beim Zusammenführen bleiben vorhandene Datensätze mit derselben ID und abweichendem Inhalt bestehen. Unbekannte Felder bleiben erhalten. Vollständige Sicherungen haben Schema 13. Die Wiederherstellung fragt vor dem Ersetzen. Schema 5 und 7 bleiben einlesbar. Der neue Teil von Schema 13 geht auch in den manuellen Drive-Snapshot ein. Ein live synchronisierender Drive-Abgleich gehört nicht zu diesem Stand.

Exportierte Wortanker enthalten begrenzten Quellkontext. Vollständige Seitenbilder mit Bibeltext sind beim JSON-Export optional. Importierte SVG-Originale werden als Bild geladen und nie als aktives HTML montiert. Studienpakete lokal und entsprechend den Rechten der verwendeten Ausgabe weitergeben.

## Ablauf beim Update

1. Vor dem Versionswechsel **Einstellungen → lokale Komplettsicherung** verwenden. Eine Sicherung mit Schema 5/7 lässt sich in 13 wiederherstellen.
2. Bei identischer Origin und identischem Browserprofil liest Version 13 die vorhandenen Stiftzüge direkt. Eine frühere localStorage-Installation ohne neue Stiftdatenbank wird mit der bisherigen transaktionalen Migration eingelesen.
3. Bei einem Wechsel zwischen Standalone-Datei, Vorschau, lokaler PWA und GitHub Pages die Sicherung importieren. Bibelmodule bei Bedarf erneut bereitstellen.
4. In **Buch → Studienbibeln & Import** einzelne Studienseiten importieren. Bei einer Fehlermeldung während der Speicherung bleiben die aktuellen Striche im Arbeitsspeicher und können über die Rettungssicherung exportiert werden.


## Induktive Projekte, Version 14.0

Das Studienpaket behält den Container `sola-scriptura-study`, Schema 1. Datensätze in `objects` unterscheiden Projekte (`inductive-project`), wiederverwendbare Symbole (`inductive-symbol`), strukturierte Einträge (`inductive-entry`) und Listen (`inductive-list`). Die Projekt-ID ist die `layer`- beziehungsweise `studyLayer`-Eigenschaft. Ein Kapitelthema verwendet einen Abschnittsschlüssel mit Versnummer 0. Listen können auf mehrere Bücher, einen semantischen Anker und eine Handschriftgruppe verweisen.

Symbolmarkierungen bleiben Stiftobjekte mit `semantic.mode: inductive`. Ihre separaten Zielbereiche enthalten Quelltext, UTF-16-Offsets und Kontext. Die Vektorpfade werden in einem normierten 100 × 100-Koordinatenraum gespeichert. Die Markierung enthält eine Kopie der verwendeten Symbolversion. Spätere Änderungen der Palette ändern bereits gesetzte Markierungen nicht. Bibliotheksexport und -import verwenden `sola-symbol-library`, Schema 1.

Die Komplettsicherung (Schema 13) umfasst dieselben Stiftobjekte und projektbezogenen Daten. Der PDF-/Bildexport übernimmt die sichtbaren Ebenen der betroffenen Seiten sowie zugehörige Studiennotizen und Listeneinträge im Anhang.
