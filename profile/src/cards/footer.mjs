import { card, line, text } from "../render/svg.mjs";

export function footer(ctx, theme) {
  const { profile } = ctx;
  const body = [
    line(28, 34, 852, 34, { stroke: theme.stroke }),
    text(440, 62, "Thanks for visiting", { size: 12, fill: theme.faint, anchor: "middle" }),
    text(440, 82, profile.email ?? "", { size: 12, weight: 600, fill: theme.accent, anchor: "middle" })
  ].join("");
  return card(theme, 880, 96, body);
}