# Anforderungen

## Ziel

Ein Obsidian-Community-Plugin soll mathematische Funktionen in einem Koordinatensystem innerhalb von Markdown-Notizen darstellen. Die Funktionsdarstellung soll sich an [obsidian-functionplot](https://github.com/leonhma/obsidian-functionplot) orientieren und die unten genannten Achsen- und Rasterregeln erfüllen.

## Funktionale Anforderungen

### Plot-Inhalt

- **F-01**: Das Plugin stellt eine oder mehrere Funktionen der Form `y = f(x)` dar. Parametrische und implizite Kurven gehören nicht zum Umfang.
- **F-02**: Ein Diagramm kann im Markdown-Quelltext der Notiz beschrieben und beim Rendern als Grafik ausgegeben werden.
- **F-03**: Für jedes Diagramm können sichtbare x- und y-Bereiche festgelegt werden. Fehlen Grenzen, gelten nachvollziehbare Standardwerte.
- **F-04**: Ein Diagramm kann optional einen Titel und Beschriftungen der Achsen zeigen.
- **F-05**: Ungültige Eingaben oder nicht auswertbare Funktionsteile dürfen das Rendern der gesamten Notiz nicht abbrechen. Das Diagramm zeigt stattdessen einen verständlichen Fehlerhinweis.

### Achsen und Raster

- **F-06**: Die positive x-Achse endet mit einem nach rechts gerichteten Pfeil.
- **F-07**: Die positive y-Achse endet mit einem nach oben gerichteten Pfeil.
- **F-08**: Der Rasterabstand ist in beiden Richtungen gleich: Eine Einheit in x-Richtung hat dieselbe Bildschirmlänge wie eine Einheit in y-Richtung. Rasterzellen sind quadratisch, auch wenn der Plotbereich rechteckig ist.
- **F-09**: Wenn `x = 0` innerhalb des sichtbaren x-Bereichs liegt, verläuft die y-Achse bei `x = 0`; andernfalls wird sie an der linken Begrenzung des Plotbereichs gezeichnet.
- **F-10**: Wenn `y = 0` innerhalb des sichtbaren y-Bereichs liegt, verläuft die x-Achse bei `y = 0`; andernfalls wird sie an der unteren Begrenzung des Plotbereichs gezeichnet.
- **F-11**: Achsenpfeile, Achsenbeschriftungen, Skalenwerte und Randbeschriftungen dürfen sich nicht gegenseitig überdecken oder abgeschnitten werden.

### Obsidian-Bedienung

- **F-12**: Das Diagramm wird automatisch beim Rendern einer passenden Markdown-Code-Block-Sprache erzeugt.
- **F-13**: Die Eingabesyntax und verfügbare Optionen werden mit Beispielen dokumentiert.
- **F-14**: Bei Eingabeänderungen wird die Grafik durch Obsidian erneut gerendert und zeigt den aktuellen Notizinhalt.
- **F-15**: Die Gleichungssprache unterstützt übliche Operatoren und Funktionen, insbesondere `exp(x^2)` und `sqrt(x)`, sowie Klammern, Konstanten und trigonometrische Funktionen.
- **F-16**: Der Diagrammrahmen wird im Querformat ausgegeben. Bei gleichen x- und y-Einheiten wird der sichtbare Wertebereich bei Bedarf so erweitert, dass die angegebenen Grenzen erhalten bleiben und Rasterzellen quadratisch sind. Wenn der Ursprung in einem Bereich liegt, wird dieser zentriert erweitert; wenn er außerhalb liegt, wird in Gegenrichtung erweitert, damit er nicht unbeabsichtigt sichtbar wird.
- **F-17**: Jede gezeichnete Funktion erhält eine eigene kontrastreiche Farbe, die sich für den Ausdruck auf Papier eignet.
- **F-18**: Die x- und y-Achsenbeschriftungen erscheinen nahe den jeweiligen positiven Pfeilspitzen.
- **F-19**: Mit `scale: pi` lassen sich Raster und Skalenbeschriftungen in Schritten von π auf beiden Achsen darstellen.
- **F-20**: Der Markdown-Codeblock verwendet die eindeutige Sprache `function-graph`.
- **F-21**: `xStep` und `yStep` legen unabhängig voneinander die Schrittweite der Skalenbeschriftungen auf den jeweiligen Achsen fest. Es sind positive Zahlen sowie π-basierte Schritte wie `pi`, `2*pi` und `pi/2` zulässig.
- **F-22**: Wenn keine achsenspezifische Schrittweite angegeben ist, werden die Skalenbeschriftungen automatisch gewählt; `scale: pi` setzt den Standard beider Achsen auf π-Schritte.
- **F-23**: Die Funktionsfarben sind heller als die bisherige Palette, bleiben unterscheidbar und behalten guten Kontrast auf weißem Papier.
- **F-24**: Die Befehlspalette bietet einen Befehl, der eine GUI zum Erstellen eines Diagramm-Codeblocks öffnet.
- **F-25**: Die GUI kann Titel, x-/y-Achsenbeschriftungen, Wertebereiche, x-/y-Schrittweiten, Rasteranzeige und eine oder mehrere Funktionen bearbeiten und fügt einen gültigen `function-graph`-Block in die aktive Markdown-Notiz ein.
- **F-26**: Tickbeschriftungen und Achsenbeschriftungen werden gegenüber der bisherigen Darstellung vergrößert.
- **F-27**: Achsenbeschriftungen und Zahlenwerte überlappen sich nicht; nahe den positiven Pfeilspitzen werden Skalenwerte nötigenfalls ausgelassen.
- **F-28**: Achsenticks werden als kurze Striche auf den Achsen gezeichnet.
- **F-29**: Funktionsgraphen werden auf die Plotfläche geclippt und erscheinen nicht außerhalb des Rasters.
- **F-30**: Zu jedem x- und y-Schritt der Skalenbeschriftung wird eine entsprechende vertikale bzw. horizontale Gitterlinie gezeichnet, sofern das Raster aktiviert ist.
- **F-31**: Gitterlinien sind gegenüber der bisherigen Darstellung etwas dunkler und dicker.
- **F-32**: Der Codeblock kann über `data` auf eine Markdown-Datei im Vault verweisen. Die erste Tabelle mit Kopf- und Trennzeile wird als Quelle verwendet.
- **F-33**: Die erste Tabellenspalte enthält numerische x-Werte; jede weitere Spalte ist eine eigene numerische y-Datenreihe. Die Tabellenreihenfolge bestimmt die Reihenfolge der einzelnen Datenkreuze.
- **F-34**: Tabellendaten werden als Kreuze ohne Verbindungslinien dargestellt; die Spaltennamen der y-Datenreihen erscheinen in einer Legende.
- **F-35**: Der Erstellungsdialog kann einen Vault-Pfad für die Datentabelle aufnehmen.
- **F-36**: Tickstriche werden am positiven Achsenende ausgelassen, falls sie dort mit dem Achsenende zusammenfallen.
- **F-37**: Wenn eine Datentabelle eingebunden ist und `bounds` fehlt, wird der sichtbare Wertebereich automatisch aus allen Tabellenpunkten abgeleitet und mit etwas Rand versehen.
- **F-38**: Ohne explizite Achsenbeschriftungen im Codeblock wird die erste Überschrift der Tabellenkopfzeile als `xLabel`, die zweite als `yLabel` verwendet.
- **F-39**: Numerische Tabellenzellen akzeptieren Dezimalpunkte und deutsches Dezimalkomma.
- **F-40**: Explizite `xLabel`- und `yLabel`-Werte im Codeblock überschreiben jeweils die Beschriftung aus der Tabellenkopfzeile. Im GUI bleiben die Beschriftungsfelder standardmäßig leer, damit Tabellenüberschriften verwendet werden können.
- **F-41**: Titel sowie x- und y-Achsenbeschriftungen werden als Markdown durch Obsidian gerendert, einschließlich mathematischer Formeln in der von Obsidian unterstützten LaTeX-Syntax.

## Qualitätsanforderungen

- **Q-01**: Rendering und Eingabe funktionieren in Obsidian Desktop und Mobile, soweit die verwendeten Bibliotheken dies unterstützen.
- **Q-02**: Die Darstellung passt sich der verfügbaren Breite des Markdown-Containers an und erhält dabei quadratische Rasterzellen.
- **Q-03**: Die Berechnung einer Funktion darf die Benutzeroberfläche bei üblichen Diagrammgrößen nicht merklich blockieren.
- **Q-04**: Plugin-Ressourcen und Ereignisbehandler werden beim Deaktivieren ordnungsgemäß freigegeben.
- **Q-05**: Die Funktionssyntax und ihre Grenzen sind dokumentiert; beliebige Texteingaben werden nicht als ausführbarer JavaScript-Code behandelt.

## Abnahmekriterien

1. Ein einfacher Funktionsblock erzeugt ein beschriftbares Koordinatensystem mit einem oder mehreren Funktionsgraphen.
2. Positive x- und y-Achsen enden jeweils mit einer klar sichtbaren Pfeilspitze.
3. Der Diagrammrahmen wird im Querformat ausgegeben. Die Rasterzellen bleiben quadratisch, auch wenn der sichtbare Wertebereich dafür erweitert werden muss.
4. Für Grenzen `x ∈ [-5, 10]` und `y ∈ [-3, 7]` schneiden sich die Achsen bei `(0, 0)`.
5. Für Grenzen, die Null auf einer Achse ausschließen, liegt die betreffende Achse am entsprechenden Plotrand.
6. Fehlerhafte Bereichsangaben oder Funktionsausdrücke führen zu einer lokalen Fehlermeldung anstelle eines Plugin-Absturzes.
7. Unterschiedliche Werte für `xStep` und `yStep` verändern die Beschriftungsabstände unabhängig voneinander; Pi-Schritte werden als π-Ausdrücke beschriftet.
8. Der Befehl „Diagramm-Codeblock einfügen“ öffnet eine GUI; eine gültige Eingabe erzeugt einen Codeblock am Cursor der aktiven Markdown-Notiz.
9. Achsen- und Tickbeschriftungen sind sichtbar größer als zuvor.
10. Achsenbeschriftungen überdecken keine Tickzahlen; Kurven bleiben vollständig innerhalb des Plotrasters.
11. Jede beschriftete x-/y-Stufe hat eine passende Gitterlinie und einen sichtbaren Strich an der jeweiligen Achse.
12. Eine Markdown-Datei mit Tabelle lässt sich per `data` einbinden; x/y-Werte werden als Kreuze ohne Verbindungslinien gezeichnet und Datenspalten in einer Legende benannt.
13. Tabellenüberschriften bestimmen standardmäßig die Achsenbeschriftungen; explizite `xLabel`-/`yLabel`-Werte im Codeblock ersetzen sie.
14. Der letzte Tickstrich fällt nicht mit dem positiven Ende einer Achse zusammen.
14. Ohne explizite `bounds` liegen alle Tabellenpunkte im automatisch ermittelten Plotbereich.

## Noch offene Entscheidungen

- Soll Zoom und Verschieben im Diagramm verfügbar sein? Das Referenzplugin unterstützt dies und kennt eine Option zum Deaktivieren.
- Sind interaktive Eingabe, ein Erstellungsdialog oder Diagrammoptionen in den Plugin-Einstellungen erforderlich, oder genügt zunächst der Codeblock?
