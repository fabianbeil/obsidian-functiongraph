"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => FunctionGraphsPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var SVG_NS = "http://www.w3.org/2000/svg";
var plotSequence = 0;
var FUNCTIONS = {
  abs: Math.abs,
  acos: Math.acos,
  asin: Math.asin,
  atan: Math.atan,
  ceil: Math.ceil,
  cos: Math.cos,
  exp: Math.exp,
  floor: Math.floor,
  ln: Math.log,
  log: Math.log10,
  max: Math.max,
  min: Math.min,
  round: Math.round,
  sin: Math.sin,
  sqrt: Math.sqrt,
  tan: Math.tan
};
var ExpressionParser = class {
  constructor(input) {
    this.input = input;
    this.position = 0;
  }
  parse() {
    const result = this.parseAddSub();
    this.skipSpaces();
    if (this.position !== this.input.length) this.fail("Unexpected input");
    return result;
  }
  parseAddSub() {
    let node = this.parseMulDiv();
    while (true) {
      this.skipSpaces();
      const op = this.peek();
      if (op !== "+" && op !== "-") break;
      this.position++;
      node = { kind: "binary", op, left: node, right: this.parseMulDiv() };
    }
    return node;
  }
  parseMulDiv() {
    let node = this.parseUnary();
    while (true) {
      this.skipSpaces();
      const op = this.peek();
      if (op !== "*" && op !== "/") break;
      this.position++;
      node = { kind: "binary", op, left: node, right: this.parseUnary() };
    }
    return node;
  }
  parseUnary() {
    this.skipSpaces();
    const op = this.peek();
    if (op === "+" || op === "-") {
      this.position++;
      return { kind: "unary", op, child: this.parseUnary() };
    }
    return this.parsePower();
  }
  parsePower() {
    let node = this.parsePrimary();
    this.skipSpaces();
    if (this.peek() === "^") {
      this.position++;
      node = { kind: "binary", op: "^", left: node, right: this.parseUnary() };
    }
    return node;
  }
  parsePrimary() {
    this.skipSpaces();
    if (this.peek() === "(") {
      this.position++;
      const node = this.parseAddSub();
      this.skipSpaces();
      if (this.peek() !== ")") this.fail("Expected )");
      this.position++;
      return node;
    }
    const remaining = this.input.slice(this.position);
    const number = /^(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?/i.exec(remaining);
    if (number) {
      this.position += number[0].length;
      return { kind: "number", value: Number(number[0]) };
    }
    const identifier = /^[a-zA-Z_][a-zA-Z_0-9]*/.exec(remaining);
    if (identifier) {
      const name = identifier[0].toLowerCase();
      this.position += identifier[0].length;
      if (name === "x") return { kind: "variable" };
      if (name === "pi") return { kind: "constant", value: Math.PI };
      if (name === "e") return { kind: "constant", value: Math.E };
      if (!Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) this.fail(`Unknown name: ${name}`);
      this.skipSpaces();
      if (this.peek() !== "(") this.fail(`Expected ( after ${name}`);
      this.position++;
      const args = [];
      this.skipSpaces();
      if (this.peek() !== ")") {
        while (true) {
          args.push(this.parseAddSub());
          this.skipSpaces();
          if (this.peek() !== ",") break;
          this.position++;
        }
      }
      if (this.peek() !== ")") this.fail("Expected ) after function arguments");
      this.position++;
      const expected = name === "min" || name === "max" ? args.length >= 1 : args.length === 1;
      if (!expected) this.fail(`${name} has an invalid number of arguments`);
      return { kind: "call", name, args };
    }
    this.fail("Expected a number, x, constant, or function");
  }
  skipSpaces() {
    while (/\s/.test(this.peek())) this.position++;
  }
  peek() {
    var _a;
    return (_a = this.input[this.position]) != null ? _a : "";
  }
  fail(message) {
    throw new Error(`${message} at position ${this.position + 1}`);
  }
};
function evaluate(node, x) {
  switch (node.kind) {
    case "number":
    case "constant":
      return node.value;
    case "variable":
      return x;
    case "unary":
      return node.op === "-" ? -evaluate(node.child, x) : evaluate(node.child, x);
    case "binary": {
      const left = evaluate(node.left, x);
      const right = evaluate(node.right, x);
      if (node.op === "+") return left + right;
      if (node.op === "-") return left - right;
      if (node.op === "*") return left * right;
      if (node.op === "/") return left / right;
      return Math.pow(left, right);
    }
    case "call":
      return FUNCTIONS[node.name](...node.args.map((arg) => evaluate(arg, x)));
  }
}
function parseConfig(source) {
  var _a, _b, _c;
  const lines = source.split(/\r?\n/);
  let header = {};
  if (((_a = lines[0]) == null ? void 0 : _a.trim()) === "---") {
    const end = lines.indexOf("---", 1);
    if (end === -1) throw new Error("The options block is missing its closing --- line.");
    for (const line of lines.slice(1, end)) {
      const colon = line.indexOf(":");
      if (colon > 0) {
        const key = line.slice(0, colon).trim();
        const value = line.slice(colon + 1).trim();
        header[key] = value.startsWith('"') ? JSON.parse(value) : value;
      }
    }
    lines.splice(0, end + 1);
  }
  const equations = lines.map((line) => line.trim()).filter(Boolean).map((line, index) => {
    var _a2;
    const match = /^(?:(\w+)\s*\(\s*x\s*\)\s*=|y\s*=)\s*(.+)$/i.exec(line);
    if (!match) throw new Error(`Line ${index + 1}: use f(x) = expression or y = expression.`);
    return { label: (_a2 = match[1]) != null ? _a2 : "y", expression: match[2] };
  });
  const dataFile = header.data ? header.data.replace(/^\[\[/, "").replace(/\]\]$/, "").split("|")[0].split("#")[0].trim() : null;
  if (!equations.length && !dataFile) throw new Error("Add a function or a data file.");
  let bounds = [-10, 10, -6, 6];
  const boundsSpecified = Boolean(header.bounds);
  if (header.bounds) {
    const values = header.bounds.replace(/[\[\]]/g, "").split(",").map(Number);
    if (values.length !== 4 || values.some((value) => !Number.isFinite(value))) {
      throw new Error("bounds must contain four numbers: [xMin, xMax, yMin, yMax].");
    }
    bounds = values;
  }
  if (bounds[0] >= bounds[1] || bounds[2] >= bounds[3]) throw new Error("Each minimum bound must be less than its maximum.");
  const grid = ((_b = header.grid) == null ? void 0 : _b.toLowerCase()) !== "false";
  const scale = ((_c = header.scale) == null ? void 0 : _c.toLowerCase()) === "pi" ? "pi" : "auto";
  if (header.scale && scale !== "pi") throw new Error("scale must be pi or omitted.");
  const xStep = parseStep(header.xStep, "xStep");
  const yStep = parseStep(header.yStep, "yStep");
  return { title: header.title, xLabel: header.xLabel, yLabel: header.yLabel, bounds, boundsSpecified, grid, scale, xStep, yStep, dataFile, equations };
}
async function loadTableData(app, path) {
  let file = app.vault.getAbstractFileByPath(path);
  if (!(file instanceof import_obsidian.TFile)) file = app.metadataCache.getFirstLinkpathDest(path, "");
  if (!(file instanceof import_obsidian.TFile)) throw new Error(`Markdown-Datei im Vault nicht gefunden: ${path}`);
  const markdown = await app.vault.cachedRead(file);
  const rows = markdown.split(/\r?\n/).map((line) => line.trim());
  let headerIndex = -1;
  let headers = [];
  for (let i = 0; i < rows.length - 1; i++) {
    if (!rows[i].includes("|") || !rows[i + 1].includes("|")) continue;
    const candidateHeaders = splitTableRow(rows[i]);
    const divider = splitTableRow(rows[i + 1]);
    if (candidateHeaders.length >= 2 && divider.length === candidateHeaders.length && divider.every((cell) => /^:?-{3,}:?$/.test(cell))) {
      headerIndex = i;
      headers = candidateHeaders;
      break;
    }
  }
  if (headerIndex < 0) throw new Error(`Keine Markdown-Tabelle mit Kopfzeile und Trennzeile gefunden: ${path}`);
  const series = headers.slice(1).map((label, index) => ({
    label: label || `y${index + 1}`,
    points: []
  }));
  for (let rowIndex = headerIndex + 2; rowIndex < rows.length && rows[rowIndex].includes("|"); rowIndex++) {
    const cells = splitTableRow(rows[rowIndex]);
    if (cells.length !== headers.length || cells.every((cell) => !cell)) continue;
    const xValue = parseTableNumber(cells[0]);
    if (xValue === null) throw new Error(`Ung\xFCltiger x-Wert in Tabellenzeile ${rowIndex + 1}: ${cells[0]}`);
    for (let column = 1; column < headers.length; column++) {
      if (!cells[column]) continue;
      const yValue = parseTableNumber(cells[column]);
      if (yValue === null) throw new Error(`Ung\xFCltiger y-Wert in Tabellenzeile ${rowIndex + 1}: ${cells[column]}`);
      series[column - 1].points.push({ x: xValue, y: yValue });
    }
  }
  const validSeries = series.filter((item) => item.points.length > 0);
  if (!validSeries.length) throw new Error(`Die Tabelle enth\xE4lt keine numerischen Datenreihen: ${path}`);
  return { xLabel: headers[0], yLabel: headers[1], series: validSeries };
}
function splitTableRow(line) {
  const content = line.replace(/^\|/, "").replace(/\|$/, "");
  return content.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|").trim().replace(/^`|`$/g, ""));
}
function parseTableNumber(cell) {
  if (!cell.trim()) return null;
  const value = Number(cell.trim().replace(",", "."));
  return Number.isFinite(value) ? value : null;
}
function parseStep(input, key) {
  var _a, _b;
  if (!input) return null;
  const value = input.trim().toLowerCase();
  if (value.includes("pi") || value.includes("\u03C0")) {
    const match = /^(?:(\d+(?:\.\d+)?)\s*\*?\s*)?(?:pi|π)(?:\s*\/\s*(\d+(?:\.\d+)?))?$/.exec(value);
    if (match) {
      const step2 = Number((_a = match[1]) != null ? _a : 1) * Math.PI / Number((_b = match[2]) != null ? _b : 1);
      if (Number.isFinite(step2) && step2 > 0) return { value: step2, pi: true };
    }
    throw new Error(`${key} must be a positive number, pi, or a multiple such as pi/2.`);
  }
  const step = Number(value);
  if (!Number.isFinite(step) || step <= 0) throw new Error(`${key} must be a positive number or pi-based step.`);
  return { value: step, pi: false };
}
function svgElement(tag, attrs = {}) {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) element.setAttribute(key, String(value));
  return element;
}
async function renderPlot(config, target, tableData, app, ctx) {
  var _a, _b, _c, _d;
  const dataSeries = (_a = tableData == null ? void 0 : tableData.series) != null ? _a : [];
  const axisXLabel = config.xLabel !== void 0 ? config.xLabel : tableData == null ? void 0 : tableData.xLabel;
  const axisYLabel = config.yLabel !== void 0 ? config.yLabel : tableData == null ? void 0 : tableData.yLabel;
  const markdownOverlays = [];
  let [xMin, xMax, yMin, yMax] = config.bounds;
  if (dataSeries.length && !config.boundsSpecified) {
    const allPoints = dataSeries.flatMap((series) => series.points);
    const dataXMin = allPoints.reduce((min, point) => Math.min(min, point.x), Infinity);
    const dataXMax = allPoints.reduce((max, point) => Math.max(max, point.x), -Infinity);
    const dataYMin = allPoints.reduce((min, point) => Math.min(min, point.y), Infinity);
    const dataYMax = allPoints.reduce((max, point) => Math.max(max, point.y), -Infinity);
    const dataXSpan = dataXMax - dataXMin || 1;
    const dataYSpan = dataYMax - dataYMin || 1;
    xMin = dataXMin - dataXSpan * 0.05;
    xMax = dataXMax + dataXSpan * 0.05;
    yMin = dataYMin - dataYSpan * 0.05;
    yMax = dataYMax + dataYSpan * 0.05;
  }
  let xSpan = xMax - xMin;
  let ySpan = yMax - yMin;
  const landscapeRatio = 1.6;
  if (xSpan / ySpan < landscapeRatio) {
    const expandedSpan = ySpan * landscapeRatio;
    if (xMin <= 0 && xMax >= 0) {
      const center = (xMin + xMax) / 2;
      xMin = center - expandedSpan / 2;
      xMax = center + expandedSpan / 2;
    } else if (xMin > 0) {
      xMax = xMin + expandedSpan;
    } else {
      xMin = xMax - expandedSpan;
    }
    xSpan = expandedSpan;
  } else {
    const expandedSpan = xSpan / landscapeRatio;
    if (yMin <= 0 && yMax >= 0) {
      const center = (yMin + yMax) / 2;
      yMin = center - expandedSpan / 2;
      yMax = center + expandedSpan / 2;
    } else if (yMin > 0) {
      yMax = yMin + expandedSpan;
    } else {
      yMin = yMax - expandedSpan;
    }
    ySpan = expandedSpan;
  }
  const left = 66;
  const right = 58;
  const top = config.title ? 46 : 24;
  const bottom = 58 + dataSeries.length * 22;
  const plotWidth = 800;
  const plotHeight = plotWidth / landscapeRatio;
  const scale = plotWidth / xSpan;
  const width = left + plotWidth + right;
  const height = top + plotHeight + bottom;
  const x = (value) => left + (value - xMin) * scale;
  const y = (value) => top + (yMax - value) * scale;
  const axisX = xMin <= 0 && xMax >= 0 ? x(0) : left;
  const axisY = yMin <= 0 && yMax >= 0 ? y(0) : top + plotHeight;
  const svg = svgElement("svg", { viewBox: `0 0 ${width} ${height}`, role: "img", "aria-label": config.title || "Function plot" });
  svg.classList.add("function-graphs-svg");
  const defs = svgElement("defs");
  const arrowId = `function-graphs-arrow-${++plotSequence}`;
  const clipId = `${arrowId}-clip`;
  const marker = svgElement("marker", { id: arrowId, markerWidth: 8, markerHeight: 8, refX: 6, refY: 3, orient: "auto", markerUnits: "strokeWidth" });
  marker.appendChild(svgElement("path", { d: "M0,0 L0,6 L6,3 z", class: "function-graphs-arrow" }));
  defs.appendChild(marker);
  const clip = svgElement("clipPath", { id: clipId });
  clip.appendChild(svgElement("rect", { x: left, y: top, width: plotWidth, height: plotHeight }));
  defs.appendChild(clip);
  svg.appendChild(defs);
  if (config.title) {
    markdownOverlays.push(addMarkdownOverlay(svg, left + plotWidth / 2 - 250, 4, 500, 38, "function-graphs-math-title", config.title));
  }
  const gridStep = config.scale === "pi" ? Math.PI : niceStep(Math.max(xSpan, ySpan) / 10);
  const defaultLabelStep = { value: gridStep, pi: config.scale === "pi" };
  const xLabelStep = (_b = config.xStep) != null ? _b : defaultLabelStep;
  const yLabelStep = (_c = config.yStep) != null ? _c : defaultLabelStep;
  if (config.grid) {
    const grid = svgElement("g", { class: "function-graphs-grid" });
    for (let value = Math.ceil(xMin / xLabelStep.value) * xLabelStep.value; value <= xMax; value += xLabelStep.value) {
      grid.appendChild(svgElement("line", { x1: x(value), y1: top, x2: x(value), y2: top + plotHeight }));
    }
    for (let value = Math.ceil(yMin / yLabelStep.value) * yLabelStep.value; value <= yMax; value += yLabelStep.value) {
      grid.appendChild(svgElement("line", { x1: left, y1: y(value), x2: left + plotWidth, y2: y(value) }));
    }
    svg.appendChild(grid);
  }
  const axes = svgElement("g", { class: "function-graphs-axis" });
  axes.appendChild(svgElement("line", { x1: left, y1: axisY, x2: left + plotWidth - 4, y2: axisY, "marker-end": `url(#${arrowId})` }));
  axes.appendChild(svgElement("line", { x1: axisX, y1: top + plotHeight, x2: axisX, y2: top + 4, "marker-end": `url(#${arrowId})` }));
  svg.appendChild(axes);
  const tickMarks = svgElement("g", { class: "function-graphs-ticks" });
  const xTitleClearance = Math.max(60, ((_d = axisXLabel == null ? void 0 : axisXLabel.length) != null ? _d : 0) * 11 + 18);
  for (let value = Math.ceil(xMin / xLabelStep.value) * xLabelStep.value; value <= xMax; value += xLabelStep.value) {
    if (Math.abs(value) < xLabelStep.value * 1e-8) continue;
    if (x(value) < left + plotWidth - 6) {
      tickMarks.appendChild(svgElement("line", { x1: x(value), y1: axisY - 4, x2: x(value), y2: axisY + 4 }));
    }
    if (x(value) > left + plotWidth - xTitleClearance) continue;
    const label = svgElement("text", { x: x(value), y: axisY + (axisY < top + plotHeight - 24 ? 18 : -8), "text-anchor": "middle", class: "function-graphs-tick" });
    label.textContent = xLabelStep.pi ? formatPi(value) : formatNumber(value);
    svg.appendChild(label);
  }
  for (let value = Math.ceil(yMin / yLabelStep.value) * yLabelStep.value; value <= yMax; value += yLabelStep.value) {
    if (Math.abs(value) < yLabelStep.value * 1e-8) continue;
    if (y(value) > top + 6) {
      tickMarks.appendChild(svgElement("line", { x1: axisX - 4, y1: y(value), x2: axisX + 4, y2: y(value) }));
    }
    if (y(value) < top + 34) continue;
    const label = svgElement("text", { x: axisX + (axisX < left + 44 ? 8 : -8), y: y(value) + 4, "text-anchor": axisX < left + 44 ? "start" : "end", class: "function-graphs-tick" });
    label.textContent = yLabelStep.pi ? formatPi(value) : formatNumber(value);
    svg.appendChild(label);
  }
  svg.appendChild(tickMarks);
  if (xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0) {
    const originLabel = svgElement("text", { x: axisX + (axisX < left + 44 ? 8 : -8), y: axisY + (axisY < top + plotHeight - 24 ? 16 : -7), "text-anchor": axisX < left + 44 ? "start" : "end", class: "function-graphs-tick" });
    originLabel.textContent = "0";
    svg.appendChild(originLabel);
  }
  const printSafeColors = ["#3b78c8", "#c34b45", "#32885c", "#8157a6", "#b37926", "#218c88", "#b94a74", "#596579"];
  const curves = svgElement("g", { class: "function-graphs-curves" });
  for (const [equationIndex, equation] of config.equations.entries()) {
    const tree = new ExpressionParser(equation.expression).parse();
    let path = "";
    let drawing = false;
    const samples = Math.max(400, Math.min(2400, Math.ceil(plotWidth * 1.5)));
    for (let i = 0; i <= samples; i++) {
      const xv = xMin + xSpan * i / samples;
      const yv = evaluate(tree, xv);
      const py = y(yv);
      if (!Number.isFinite(yv) || py < top - plotHeight * 4 || py > top + plotHeight * 5) {
        drawing = false;
        continue;
      }
      path += `${drawing ? "L" : "M"}${x(xv).toFixed(2)},${py.toFixed(2)} `;
      drawing = true;
    }
    curves.appendChild(svgElement("path", { d: path.trim(), class: "function-graphs-curve", stroke: printSafeColors[equationIndex % printSafeColors.length], "clip-path": `url(#${clipId})` }));
  }
  for (const [seriesIndex, series] of dataSeries.entries()) {
    const color = printSafeColors[(config.equations.length + seriesIndex) % printSafeColors.length];
    const crossSize = 5;
    for (const point of series.points) {
      const px = x(point.x);
      const py = y(point.y);
      const cross = `M${(px - crossSize).toFixed(2)},${(py - crossSize).toFixed(2)} L${(px + crossSize).toFixed(2)},${(py + crossSize).toFixed(2)} M${(px - crossSize).toFixed(2)},${(py + crossSize).toFixed(2)} L${(px + crossSize).toFixed(2)},${(py - crossSize).toFixed(2)}`;
      curves.appendChild(svgElement("path", { d: cross, class: "function-graphs-data-cross", stroke: color, "clip-path": `url(#${clipId})`, "aria-label": `${series.label}: (${formatNumber(point.x)}, ${formatNumber(point.y)})` }));
    }
  }
  svg.insertBefore(curves, axes);
  dataSeries.forEach((series, index) => {
    const yPosition = top + plotHeight + 20 + index * 22;
    const color = printSafeColors[(config.equations.length + index) % printSafeColors.length];
    svg.appendChild(svgElement("path", { d: `M${left + 7},${yPosition - 8} L${left + 15},${yPosition} M${left + 7},${yPosition} L${left + 15},${yPosition - 8}`, stroke: color, "stroke-width": 2 }));
    const legendLabel = svgElement("text", { x: left + 30, y: yPosition, class: "function-graphs-legend" });
    legendLabel.textContent = series.label;
    svg.appendChild(legendLabel);
  });
  if (axisXLabel) {
    markdownOverlays.push(addMarkdownOverlay(svg, left + plotWidth - 228, axisY - 34, 220, 32, "function-graphs-math-label function-graphs-math-label-x", axisXLabel));
  }
  if (axisYLabel) {
    const labelWidth = Math.min(220, Math.max(48, width - axisX - 8));
    const placeRight = width - axisX > 150;
    const labelX = placeRight ? axisX + 10 : Math.max(8, axisX - labelWidth - 10);
    markdownOverlays.push(addMarkdownOverlay(svg, labelX, top - 24, labelWidth, 30, `function-graphs-math-label function-graphs-math-label-y${placeRight ? "" : " function-graphs-math-label-y-left"}`, axisYLabel));
  }
  target.replaceChildren(svg);
  for (const overlay of markdownOverlays) {
    const child = new import_obsidian.MarkdownRenderChild(overlay.container);
    ctx.addChild(child);
    await import_obsidian.MarkdownRenderer.render(app, overlay.markdown, overlay.container, ctx.sourcePath, child);
  }
}
function addMarkdownOverlay(svg, x, y, width, height, className, markdown) {
  const foreignObject = svgElement("foreignObject", { x, y, width, height });
  const container = document.createElement("div");
  container.className = `function-graphs-math ${className}`;
  foreignObject.appendChild(container);
  svg.appendChild(foreignObject);
  return { container, markdown };
}
function niceStep(raw) {
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const normalized = raw / magnitude;
  return (normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10) * magnitude;
}
function formatNumber(value) {
  return Number(value.toPrecision(5)).toString();
}
function formatPi(value) {
  const ratio = value / Math.PI;
  let numerator = Math.round(ratio);
  let denominator = 1;
  for (let candidate = 1; candidate <= 12; candidate++) {
    const candidateNumerator = Math.round(ratio * candidate);
    if (Math.abs(ratio - candidateNumerator / candidate) < 1e-7) {
      numerator = candidateNumerator;
      denominator = candidate;
      break;
    }
  }
  if (numerator === 0) return "0";
  const sign = numerator < 0 ? "\u2212" : "";
  const magnitude = Math.abs(numerator);
  if (denominator === 1) return magnitude === 1 ? `${sign}\u03C0` : `${sign}${magnitude}\u03C0`;
  const top = magnitude === 1 ? "\u03C0" : `${magnitude}\u03C0`;
  return `${sign}${top}/${denominator}`;
}
function renderError(target, error) {
  target.replaceChildren();
  const message = document.createElement("div");
  message.className = "function-graphs-error";
  message.textContent = error instanceof Error ? error.message : "Could not render this function plot.";
  target.appendChild(message);
}
var FunctionGraphsPlugin = class extends import_obsidian.Plugin {
  onload() {
    this.addCommand({
      id: "insert-function-graph",
      name: "Diagramm-Codeblock einf\xFCgen",
      editorCallback: (editor) => new FunctionGraphModal(this, editor).open()
    });
    this.registerMarkdownCodeBlockProcessor("function-graph", async (source, element, ctx) => {
      try {
        const config = parseConfig(source);
        const tableData = config.dataFile ? await loadTableData(this.app, config.dataFile) : null;
        await renderPlot(config, element, tableData, this.app, ctx);
      } catch (error) {
        renderError(element, error);
      }
    });
  }
};
var FunctionGraphModal = class extends import_obsidian.Modal {
  constructor(plugin, editor) {
    super(plugin.app);
    this.editor = editor;
    this.titleValue = "";
    this.xLabelValue = "";
    this.yLabelValue = "";
    this.boundsValue = "-10, 10, -6, 6";
    this.xStepValue = "";
    this.yStepValue = "";
    this.dataFileValue = "";
    this.functionsValue = "";
    this.gridValue = true;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.empty();
    this.setTitle("Funktionsdiagramm einf\xFCgen");
    new import_obsidian.Setting(contentEl).setName("Titel").addText(
      (text) => text.setPlaceholder("Optionaler Diagrammtitel").onChange((value) => this.titleValue = value)
    );
    new import_obsidian.Setting(contentEl).setName("x-Achsenbeschriftung").addText(
      (text) => text.setPlaceholder("x (optional)").setValue(this.xLabelValue).onChange((value) => this.xLabelValue = value)
    );
    new import_obsidian.Setting(contentEl).setName("y-Achsenbeschriftung").addText(
      (text) => text.setPlaceholder("y (optional)").setValue(this.yLabelValue).onChange((value) => this.yLabelValue = value)
    );
    new import_obsidian.Setting(contentEl).setName("Grenzen [xMin, xMax, yMin, yMax]").addText(
      (text) => text.setValue(this.boundsValue).onChange((value) => this.boundsValue = value)
    );
    new import_obsidian.Setting(contentEl).setName("x-Schrittweite").setDesc("Zum Beispiel 1, pi oder pi/2. Leer = automatisch.").addText(
      (text) => text.setPlaceholder("Automatisch").onChange((value) => this.xStepValue = value)
    );
    new import_obsidian.Setting(contentEl).setName("y-Schrittweite").setDesc("Zum Beispiel 1, pi oder pi/2. Leer = automatisch.").addText(
      (text) => text.setPlaceholder("Automatisch").onChange((value) => this.yStepValue = value)
    );
    new import_obsidian.Setting(contentEl).setName("Datentabelle").setDesc("Optionaler Vault-Pfad einer Markdown-Datei mit einer Tabelle (erste Spalte x, weitere Spalten y-Reihen). Tabellen\xFCberschriften werden als Achsenbeschriftungen verwendet.").addText((text) => text.setPlaceholder("Daten/Messwerte.md").onChange((value) => this.dataFileValue = value));
    new import_obsidian.Setting(contentEl).setName("Raster anzeigen").addToggle(
      (toggle) => toggle.setValue(this.gridValue).onChange((value) => this.gridValue = value)
    );
    new import_obsidian.Setting(contentEl).setName("Funktionen").setDesc("Optional: eine Funktion pro Zeile. Bei einer Datentabelle kann dieses Feld leer bleiben.").addTextArea((text) => {
      text.setPlaceholder("f(x) = x^2");
      text.setValue(this.functionsValue).onChange((value) => this.functionsValue = value);
      text.inputEl.rows = 5;
      text.inputEl.addClass("function-graphs-function-input");
    });
    new import_obsidian.Setting(contentEl).addButton(
      (button) => button.setButtonText("Einf\xFCgen").setCta().onClick(() => this.insertBlock())
    ).addExtraButton((button) => button.setIcon("cross").setTooltip("Abbrechen").onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
  insertBlock() {
    const bounds = this.boundsValue.split(",").map((value) => Number(value.trim()));
    if (bounds.length !== 4 || bounds.some((value) => !Number.isFinite(value)) || bounds[0] >= bounds[1] || bounds[2] >= bounds[3]) {
      new import_obsidian.Notice("Bitte g\xFCltige Grenzen mit vier Zahlen angeben.");
      return;
    }
    try {
      if (this.xStepValue.trim()) parseStep(this.xStepValue, "xStep");
      if (this.yStepValue.trim()) parseStep(this.yStepValue, "yStep");
      const title = this.titleValue.trim() ? `title: ${yamlString(this.titleValue.trim())}
` : "";
      const xLabel = this.xLabelValue.trim() ? `xLabel: ${yamlString(this.xLabelValue.trim())}
` : "";
      const yLabel = this.yLabelValue.trim() ? `yLabel: ${yamlString(this.yLabelValue.trim())}
` : "";
      const xStep = this.xStepValue.trim() ? `xStep: ${this.xStepValue.trim()}
` : "";
      const yStep = this.yStepValue.trim() ? `yStep: ${this.yStepValue.trim()}
` : "";
      const dataFile = this.dataFileValue.trim() ? `data: ${yamlString(this.dataFileValue.trim())}
` : "";
      const functionLines = this.functionsValue.trim();
      const source = `---
${title}${xLabel}${yLabel}bounds: [${bounds.join(", ")}]
grid: ${this.gridValue}
${xStep}${yStep}${dataFile}---
${functionLines}
`;
      parseConfig(source);
      const block = "```function-graph\n" + source + "```";
      const cursor = this.editor.getCursor();
      const line = this.editor.getLine(cursor.line);
      const before = line.slice(0, cursor.ch);
      const after = line.slice(cursor.ch);
      const leading = before ? "\n" : cursor.line > 0 && this.editor.getLine(cursor.line - 1).trim() ? "\n" : "";
      const trailing = after ? "\n" : "";
      this.editor.replaceSelection(`${leading}${block}${trailing}`);
      this.close();
    } catch (error) {
      new import_obsidian.Notice(error instanceof Error ? error.message : "Der Diagramm-Codeblock ist ung\xFCltig.");
    }
  }
};
function yamlString(value) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ")}"`;
}
