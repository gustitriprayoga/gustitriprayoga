import { card, chip, rect, text, wrap } from "../render/svg.mjs";

export function hero(ctx, theme) {
  const { profile } = ctx;
  const tagline = wrap(profile.tagline ?? "", 64, 2);
  const initials = profile.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 3).toUpperCase();

  const chips = [];
  let x = 52;
  if (profile.availability) {
    const entry = chip(theme, x, 176, profile.availability, { fill: theme.accent, color: theme.name === "dark" ? "#0B0F14" : "#FFFFFF", stroke: "none" });
    chips.push(entry.body);
    x += entry.width + 10;
  }
  if (profile.location) {
    const entry = chip(theme, x, 176, profile.location, { fill: theme.panelAlt, color: theme.muted, stroke: theme.stroke, size: 11 });
    chips.push(entry.body);
    x += entry.width + 10;
  }
  if (profile.current?.role) {
    const entry = chip(theme, x, 176, profile.current.role, { fill: theme.panelAlt, color: theme.text, stroke: theme.stroke, size: 11 });
    chips.push(entry.body);
  }

  const body = [
    rect(28, 46, 4, 158, { fill: theme.accent, rx: 2 }),
    text(52, 76, profile.name, { size: 40, weight: 800, fill: theme.text }),
    text(52, 108, profile.headline, { size: 17, weight: 600, fill: theme.accent }),
    ...tagline.map((line, index) => text(52, 134 + index * 19, line, { size: 13, fill: theme.muted })),
    ...chips,
    rect(700, 46, 152, 158, { fill: theme.panelAlt, stroke: theme.stroke, rx: 16 }),
    text(776, 116, initials, { size: 34, weight: 800, fill: theme.accent, anchor: "middle" }),
    text(776, 146, "FULLSTACK", { size: 9, weight: 700, fill: theme.faint, anchor: "middle", letter: 2 }),
    text(776, 160, "DEVELOPER", { size: 9, weight: 700, fill: theme.faint, anchor: "middle", letter: 2 }),
    theme.name === "dark"
      ? `<circle cx="884" cy="0" r="120" fill="${theme.accent}" opacity="0.05"/>`
      : `<circle cx="884" cy="0" r="120" fill="${theme.accent}" opacity="0.06"/>`
  ].join("");

  return card(theme, 880, 236, body);
}

export const heroAlt = (profile) => `${profile.name} — ${profile.headline}`;