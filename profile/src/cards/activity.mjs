import { card, compact, rect, text } from "../render/svg.mjs";

export function activity(ctx, theme) {
  const { stats } = ctx;
  const weeks = stats.activityWeeks.slice(-53);
  const cell = 11;
  const gap = 3;
  const startX = 28;
  const startY = 54;
  const buckets = (count) => {
    if (!count) return 0;
    if (count < 2) return 1;
    if (count < 5) return 2;
    if (count < 9) return 3;
    return 4;
  };
  const fills = [
    theme.panelAlt,
    theme.name === "dark" ? "#2B3B22" : "#E4E9FF",
    theme.name === "dark" ? "#4C6A28" : "#B9C4FF",
    theme.name === "dark" ? "#7FA23A" : "#7C8CFF",
    theme.accent
  ];

  const grid = weeks.map((week, weekIndex) => week.map((day, dayIndex) => {
    const x = startX + weekIndex * (cell + gap);
    const y = startY + dayIndex * (cell + gap);
    if (!day) return "";
    return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="2.5" fill="${fills[buckets(day.contributionCount)]}"><title>${day.date}: ${day.contributionCount} contributions</title></rect>`;
  }).join("")).join("");

  const legendX = 760;
  const legend = [0, 1, 2, 3, 4].map((level, index) => rect(legendX + index * (cell + gap), 150, cell, cell, { fill: fills[level], rx: 2.5 })).join("");
  const total = text(852, 26, `${compact(stats.contributionsRecent)} contributions in the last year`, { size: 11, weight: 600, fill: theme.muted, anchor: "end" });
  const less = text(legendX - 8, 161, "less", { size: 9, fill: theme.faint, anchor: "end" });
  const more = text(838, 161, "more", { size: 9, fill: theme.faint });

  return card(theme, 880, 176, grid + total + legend + less + more, { title: "Contribution activity" });
}