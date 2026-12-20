import { card, chip, text } from "../render/svg.mjs";

export function connect(ctx, theme) {
  const { profile } = ctx;
  const socials = profile.socials.filter((entry) => entry.url);
  let x = 316;
  const parts = [];
  for (const entry of socials.slice(0, 4)) {
    const label = entry.handle || entry.label;
    const width = Math.max(34, Math.round(label.length * 11 * 0.62 + 22));
    parts.push(chip(theme, x, 48, label, {
      fill: theme.panelAlt,
      color: theme.text,
      stroke: theme.stroke,
      size: 11,
      height: 28
    }).body);
    x += width + 10;
  }

  const body = [
    text(28, 54, "Let's build something.", { size: 18, weight: 700, fill: theme.text }),
    text(28, 76, "Open for freelance work and collaborations.", { size: 11.5, fill: theme.muted }),
    ...parts
  ].join("");

  return card(theme, 880, 104, body);
}