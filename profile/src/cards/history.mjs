import { card, rect, text } from "../render/svg.mjs";

export function history(ctx, theme) {
  const { stats } = ctx;
  const years = stats.yearly;
  const baseline = 128;
  const maxHeight = 74;
  const slot = years.length ? 790 / years.length : 0;
  const barWidth = Math.min(46, Math.max(18, slot * 0.52));

  const bars = years.map((entry, index) => {
    const height = Math.max(3, Math.round((entry.count / stats.yearlyMax) * maxHeight));
    const x = 44 + slot * index + (slot - barWidth) / 2;
    const latest = index === years.length - 1;
    return [
      rect(x, baseline - height, barWidth, height, { fill: latest ? theme.accent : theme.accent, rx: 4, opacity: latest ? 1 : 0.35 + index * 0.08 }),
      text(x + barWidth / 2, baseline - height - 7, String(entry.count), { size: 10, weight: 700, fill: latest ? theme.text : theme.muted, anchor: "middle" }),
      text(x + barWidth / 2, baseline + 17, String(entry.year), { size: 10.5, weight: 600, fill: latest ? theme.text : theme.faint, anchor: "middle" })
    ].join("");
  }).join("");

  return card(theme, 880, 168, bars, { title: "Contributions per year" });
}