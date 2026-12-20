// Tiny SVG helpers: everything is a string, no dependencies.
const FONT_SANS = "'Inter','Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
const FONT_MONO = "'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace";

export function esc(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function text(x, y, value, options = {}) {
  const {
    size = 13,
    fill = "#E6EDF3",
    weight = 400,
    family = FONT_SANS,
    anchor = "start",
    opacity = 1,
    letter = 0
  } = options;
  const spacing = letter ? ` letter-spacing="${letter}"` : "";
  return `<text x="${x}" y="${y}" font-family="${family}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" opacity="${opacity}"${spacing}>${esc(value)}</text>`;
}

export function mono(x, y, value, options = {}) {
  return text(x, y, value, { ...options, family: options.family ?? FONT_MONO });
}

export function rect(x, y, width, height, options = {}) {
  const { fill = "none", stroke = "none", rx = 0, strokeWidth = 1, opacity = 1 } = options;
  return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}"/>`;
}

export function circle(cx, cy, r, options = {}) {
  const { fill = "none", stroke = "none", strokeWidth = 1, opacity = 1 } = options;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}"/>`;
}

export function line(x1, y1, x2, y2, options = {}) {
  const { stroke = "#1F2A38", strokeWidth = 1, opacity = 1 } = options;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${strokeWidth}" opacity="${opacity}"/>`;
}

export function card(theme, width, height, body, { title } = {}) {
  const label = title ? text(28, 26, title.toUpperCase(), { size: 11, weight: 700, fill: theme.faint, letter: 1.6 }) : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img">
${rect(0.5, 0.5, width - 1, height - 1, { fill: theme.bg, stroke: theme.stroke, rx: 16 })}
${label}
${body}
</svg>`;
}

export function chip(theme, x, y, label, options = {}) {
  const { size = 12, fill = theme.panelAlt, color = theme.text, stroke = theme.stroke, height = 24, padX = 10 } = options;
  const width = Math.max(34, Math.round(String(label).length * size * 0.62 + padX * 2));
  return {
    width,
    body: `${rect(x, y, width, height, { fill, stroke, rx: height / 2 })}${text(x + width / 2, y + height / 2 + size * 0.36, label, { size, fill: color, anchor: "middle", weight: 500 })}`
  };
}

// Greedy wrap by approximate character count; good enough for short card copy.
export function wrap(value, maxChars, maxLines = 3) {
  const words = String(value ?? "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    kept[maxLines - 1] = `${kept[maxLines - 1].replace(/[.,;:]$/, "")}…`;
    return kept;
  }
  return lines;
}

export function pct(value, total) {
  return total > 0 ? Math.round((value / total) * 100) : 0;
}

export function compact(value) {
  const n = Number(value) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

export function shortDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });
}