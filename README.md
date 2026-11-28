# Function Graphs

Ein Obsidian-Plugin zum Plotten von Funktionen `y = f(x)` mit quadratischem Raster, Querformat und Achsen durch den Ursprung. Kurven verwenden kontrastreiche, drucktaugliche Farben.

## Dokumente

- [Anforderungen](requirements.md): Umfang, Verhalten und Abnahmekriterien.
- [Technische Analyse](technical-notes.md): Bezug zur Obsidian-API und zum Referenzplugin.
- [Drittanbieter-Lizenzen](licenses/obsidian-functionplot-MIT.txt): MIT-Lizenz des Referenzprojekts.

## Verwendung

Über die Befehlspalette **„Diagramm-Codeblock einfügen“** öffnet sich ein Formular für Titel, Achsenbeschriftungen, Wertebereiche, x-/y-Schrittweiten, Raster und Funktionsausdrücke. Mit **Einfügen** wird der fertige Block an der Cursorposition in die aktive Markdown-Notiz geschrieben.

Um Tabellendaten zu plotten, gib im Block einen Vault-Pfad zu einer Markdown-Datei an. Die Tabelle muss eine Kopfzeile und eine Trennzeile haben; die erste Spalte enthält x-Werte, jede weitere Spalte eine y-Datenreihe. Dezimalzahlen dürfen einen Punkt oder ein deutsches Komma verwenden. Die Datenpunkte erscheinen als Kreuze ohne Verbindungslinien, und die Spaltennamen werden in einer Legende ausgewiesen. Standardmäßig beschriftet die erste Überschrift die x-Achse und die zweite die y-Achse. Mit `xLabel` und `yLabel` im Codeblock kannst du sie überschreiben, zum Beispiel mit `xLabel: t/s`. Wenn du `bounds` weglässt, wird der Wertebereich automatisch an die Tabellendaten angepasst.

```function-graph
---
data: "Daten/Messwerte.md"
xLabel: Zeit
yLabel: Temperatur
bounds: [0, 10, 0, 40]
---
```

Beispielinhalt der Datei `Daten/Messwerte.md`:

```markdown
| Zeit | Temperatur | Sollwert |
| ---: | ---: | ---: |
| 0 | 18 | 20 |
| 2 | 23 | 22 |
| 4 | 28 | 24 |
```

In einer Notiz einen `function-graph`-Codeblock anlegen:

````markdown
```function-graph
---
title: Exponentialfunktion
xLabel: x
yLabel: y
bounds: [-4, 4, -2, 12]
grid: true
scale: pi
xStep: pi/2
yStep: pi
---
f(x) = exp(x)
g(x) = x^2
h(x) = sqrt(x)
```
````

Alternativ kann jede Funktionszeile mit `y = ...` beginnen. Unterstützt werden `+`, `-`, `*`, `/`, `^`, Klammern, `pi`, `e` sowie `abs`, `acos`, `asin`, `atan`, `ceil`, `cos`, `exp`, `floor`, `ln`, `log` (Basis 10), `max`, `min`, `round`, `sin`, `sqrt` und `tan`. Multiplikation muss explizit mit `*` geschrieben werden, zum Beispiel `2*x`. `xStep` und `yStep` legen unabhängig voneinander den Abstand der Skalenbeschriftungen und Gitterlinien fest; erlaubt sind positive Zahlen und π-Schritte wie `pi`, `2*pi` oder `pi/2`. Ohne diese Angaben werden die Abstände automatisch gewählt. Mit `scale: pi` sind die automatischen Abstände auf beiden Achsen π. Beschriftungen stehen neben den positiven Achsenpfeilen. Der sichtbare Bereich kann bei Bedarf über die angegebenen `bounds` hinaus erweitert werden, damit das Diagramm im Querformat bleibt und die Rasterzellen quadratisch sind.

Titel und Achsenbeschriftungen werden wie anderer Obsidian-Markdown gerendert. Du kannst darin Inline-LaTeX verwenden, zum Beispiel `xLabel: "$t / \\mathrm{s}$"` oder `yLabel: "$\\Delta s$"`.

Zum lokalen Laden als Obsidian-Plugin müssen `main.js`, `manifest.json` und `styles.css` im Plugin-Ordner vorhanden sein. Zum Bauen werden Node.js und npm benötigt; `npm install` und danach `npm run build` erzeugen `main.js`.

## Ausgangslage

Das Plugin stellt Funktionen `y=f(x)` dar und basiert konzeptionell auf [obsidian-functionplot](https://github.com/leonhma/obsidian-functionplot). Dessen MIT-Lizenz ist unter [`licenses/`](licenses/obsidian-functionplot-MIT.txt) abgelegt. Die zentralen Darstellungsanforderungen sind Pfeilspitzen an den positiven Achsenenden, ein quadratisches Raster und Achsen durch den Ursprung, sofern dieser im sichtbaren Ausschnitt liegt.
