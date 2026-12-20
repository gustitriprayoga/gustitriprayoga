import { card, compact, rect, text } from "../render/svg.mjs";

export function stats(ctx, theme) {
  const { stats } = ctx;
  const cells = [
    ["Contributions", compact(stats.contributionsAllTime)],
    ["Public repos", compact(stats.reposPublic)],
    ["Stars", compact(stats.stars)],
    ["Followers", compact(stats.followers)],
    ["Longest streak", `${stats.longestStreak}d`]
  ];
  const width = 880;
  const cellWidth = 824 / cells.length;
  const body = cells.map(([label, value], index) => {
    const x = 28 + cellWidth * index + cellWidth / 2;
    const separator = index > 0 ? rect(28 + cellWidth * index, 40, 1, 56, { fill: theme.stroke }) : "";
    return `${separator}${text(x, 64, value, { size: 28, weight: 800, fill: theme.text, anchor: "middle" })}${text(x, 88, label.toUpperCase(), { size: 9.5, weight: 600, fill: theme.faint, anchor: "middle", letter: 1.4 })}`;
  }).join("");

  return card(theme, width, 118, body);
}