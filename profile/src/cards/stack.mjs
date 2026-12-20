import { card, chip, text } from "../render/svg.mjs";

export function stack(ctx, theme) {
  const { profile } = ctx;
  const groups = [
    { items: profile.skills.frameworks, accent: true },
    { items: profile.skills.languages, accent: false },
    { items: profile.skills.databases, accent: false },
    { items: profile.skills.tools, accent: false }
  ].filter((group) => group.items.length);

  let x = 28;
  let y = 52;
  const parts = [];
  for (const group of groups) {
    for (const item of group.items) {
      const width = Math.max(34, Math.round(String(item).length * 11.5 * 0.62 + 20));
      if (x + width > 852) {
        x = 28;
        y += 34;
      }
      parts.push(chip(theme, x, y, item, {
        fill: group.accent ? theme.accentSoft : theme.panelAlt,
        color: group.accent ? theme.accent : theme.text,
        stroke: group.accent ? theme.accent : theme.stroke,
        size: 11.5,
        height: 26
      }).body);
      x += width + 8;
    }
  }

  return card(theme, 880, y + 52, parts.join(""), { title: "Stack" });
}