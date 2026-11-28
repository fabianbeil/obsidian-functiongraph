# Technische Analyse

## Obsidian-API

### Einbindung eines Diagramms

Für Diagramme, die aus einem Markdown-Codeblock entstehen, passt `Plugin.registerMarkdownCodeBlockProcessor(language, handler)`. Der Prozessor erhält den Codeblock-Inhalt und ein Zielelement (`HTMLElement`), in das das Diagramm gerendert werden kann. Die Registrierung gehört in `Plugin.onload()`; Obsidian verwaltet die Registrierung im Plugin-Lebenszyklus. Ein eigener `ItemView` ist dafür nicht erforderlich, solange das Diagramm direkt in einer Notiz stehen soll.

Der Prozessor registriert die eindeutige Blocksprache `function-graph`. Das Referenzplugin verwendet `functionplot`; ein projektspezifischer Name reduziert Konflikte mit anderen Markdown-Codeblock-Prozessoren.

### Einstellungen und Befehle

Die Obsidian-Plugin-API stellt `addCommand()` zur Registrierung eines Befehls in der Befehlspalette bereit. Das Plugin bietet „Diagramm-Codeblock einfügen“ über einen `Modal` mit `Setting`-Feldern und schreibt nach Eingabevalidierung in den aktiven `Editor`. Das Referenzplugin bietet ebenfalls einen Erstellungsbefehl und zusätzlich eine Einstellungsseite.

### Lebenszyklus

Registrierungen und Listener müssen mit dem Plugin-Lebenszyklus verknüpft sein. Die Obsidian-Dokumentation empfiehlt außerdem, `onload()` auf notwendige Registrierungen zu beschränken und dort keine teuren Berechnungen auszuführen.

## Referenzplugin: obsidian-functionplot

Das README des Referenzprojekts dokumentiert:

- Codeblöcke mit Sprache `functionplot`.
- Frontmatter-ähnliche Optionen `title`, `xLabel`, `yLabel`, `bounds`, `disableZoom` und `grid`.
- Funktionsdefinitionen der Form `name(variable)=expression`.
- Ein optionales GUI über den Befehl „Plot a Function“.
- Plugin-Einstellungen unter anderem für Schriftgrößen, Linienstärken und Farben.
- Standardgrenzen von `-10 < x < 10` und `-10 < y < 10` für den Dialogablauf.

Der Quelltext von `src/main.ts` bestätigt, dass das Plugin `registerMarkdownCodeBlockProcessor("functionplot", ...)` verwendet. Der Prozessor zerlegt den Block in Header-Optionen und Funktionen, ergänzt Standardoptionen und ruft anschließend die Plot-Erzeugung auf. Die Codeblock-API ist daher ein gut passendes Integrationsmuster.

Die gewünschte Geometrie und Darstellung weicht von den Referenz-Defaults ab. Der Renderer nutzt ein Querformat, hält den Pixelmaßstab pro Werte-Einheit auf beiden Achsen gleich und erweitert den sichtbaren Bereich bei Bedarf, ohne explizite Grenzen abzuschneiden oder den Ursprung unbeabsichtigt einzublenden. `xStep` und `yStep` stellen separate Abstände für die Skalenbeschriftungen ein; `scale: pi` setzt den Standard beider Achsen auf π-Schritte. Diese Anforderungen stehen in [requirements.md](requirements.md).

Mit `data: "Pfad/Zur/Datei.md"` kann außerdem die erste Markdown-Tabelle einer Vault-Datei als Datenquelle eingebunden werden. Die erste Spalte liefert x-Werte und standardmäßig das x-Achsenlabel, weitere Spalten liefern y-Reihen; standardmäßig wird der erste y-Spaltenkopf als y-Achsenlabel verwendet. Explizite `xLabel`- und `yLabel`-Werte im Codeblock überschreiben diese Standardbeschriftungen. Der Renderer verwendet `Vault.cachedRead()` und zeichnet jeden Tabellenwert als einzelnes Kreuz, ohne Punkte zu verbinden.

Titel und Achsentexte werden als Markdown in SVG-`foreignObject`-Elemente gerendert. `MarkdownRenderer.render()` übernimmt dadurch auch Obsidian-LaTeX und bindet zugehörige Render-Komponenten über `MarkdownPostProcessorContext.addChild()` an den Lebenszyklus des Codeblocks.

## Darstellungshinweise für die Umsetzung

- Ein quadratisches Raster erfordert denselben Pixelmaßstab pro Werte-Einheit auf beiden Achsen. Der Diagrammrahmen ist im Querformat; deshalb kann der sichtbare Wertebereich über die angegebenen Grenzen hinaus erweitert werden. Die angegebenen Grenzen bleiben dabei vollständig sichtbar.
- Achsenpositionen werden unabhängig berechnet: x-Achse bei `y=0`, falls Null im y-Bereich liegt, ansonsten am unteren Plotrand; y-Achse bei `x=0`, falls Null im x-Bereich liegt, ansonsten am linken Plotrand.
- Pfeilspitzen sollten Teil der Achsenzeichnung sein und innerhalb des Zeichenbereichs berücksichtigt werden, damit Enden nicht durch Clipping abgeschnitten werden.
- Für mathematischen Ausdruckstext sollte ein Parser bzw. eine begrenzte Ausdruckssprache verwendet werden. `eval` oder die Ausführung beliebiger JavaScript-Eingaben wäre ein unnötiges Sicherheitsrisiko.
- Eine SVG-basierte Ausgabe eignet sich für scharfe Linien, Text und Pfeile bei unterschiedlichen Auflösungen. Diese Wahl ist eine Implementierungsempfehlung, keine festgelegte Nutzeranforderung.

## Quellen

- [Referenzplugin: README und Codeblock-Syntax](https://github.com/leonhma/obsidian-functionplot)
- [Referenzplugin: `src/main.ts`](https://github.com/leonhma/obsidian-functionplot/blob/master/src/main.ts)
- [Obsidian Developer Docs: Build a plugin](https://docs.obsidian.md/Plugins/Getting%20started/Build%20a%20plugin)
- [Obsidian Developer Docs: Plugin manifest](https://docs.obsidian.md/Reference/Manifest)
- [Obsidian Developer Docs: Lifecycle management](https://docs.obsidian.md/plugins/guides/lifecycle-management)
- [Obsidian Developer Docs: Optimize plugin load time](https://docs.obsidian.md/plugins/guides/load-time)
