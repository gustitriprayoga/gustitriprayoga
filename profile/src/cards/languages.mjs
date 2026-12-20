import { card, circle, rect, text } from "../render/svg.mjs";

export function languages(ctx, theme) {
  const { stats } = ctx;
  const rows = stats.languages.length ? stats.languages : [{ name: "No data yet", color: theme.faint, percent: 0 }];
  const body = rows.slice(0, 6).map((language, index) => {
    const y = 54 + index * 23;
    const trackWidth = 592;
    const fillWidth = Math.max(2, Math.round((language.percent / 100) * trackWidth));
    return [
      circle(34, y - 4, 4, { fill: language.color }),
      text(48, y, language.name, { size: 12.5, weight: 600, fill: theme.text }),
      rect(190, y - 8, trackWidth, 8, { fill: theme.panelAlt, rx: 4 }),
      rect(190, y - 8, fillWidth, 8, { fill: theme.accent, rx: 4, opacity: 0.9 - index * 0.1 }),
      text(818, y, `${language.percent}%`, { size: 11.5, weight: 700, fill: theme.muted, anchor: "end" })
    ].join("");
  }).join("");

  const note = text(28, 194, stats.languageSource === "commit" ? "By commits in the last year" : "By repository language size", { size: 10, fill: theme.faint });

  return card(theme, 880, 206, body + note, { title: "Languages" });
}