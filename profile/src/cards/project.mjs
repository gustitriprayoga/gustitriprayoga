import { card, circle, compact, rect, text, wrap } from "../render/svg.mjs";

export function projectCard(ctx, theme, project) {
  const live = ctx.snapshot.projects?.[project.repo] ?? null;
  const language = live?.language ?? project.stack[0] ?? null;
  const stars = live?.stars ?? 0;
  const description = wrap(project.description, 38, 2);
  const name = project.name.length > 26 ? `${project.name.slice(0, 25)}…` : project.name;

  const body = [
    rect(20, 20, 3, 18, { fill: theme.accent, rx: 1.5 }),
    text(30, 34, name, { size: 14.5, weight: 700, fill: theme.text }),
    ...description.map((line, index) => text(20, 60 + index * 16, line, { size: 10.8, fill: theme.muted })),
    language ? circle(26, 121, 3.5, { fill: theme.accent2 }) : "",
    language ? text(36, 125, language, { size: 10.5, weight: 600, fill: theme.muted }) : "",
    stars > 0 ? text(268, 125, `${compact(stars)} stars`, { size: 10.5, weight: 700, fill: theme.accent, anchor: "end" }) : "",
    theme.name === "dark"
      ? `<circle cx="292" cy="0" r="46" fill="${theme.accent}" opacity="0.05"/>`
      : `<circle cx="292" cy="0" r="46" fill="${theme.accent}" opacity="0.05"/>`
  ].join("");

  return card(theme, 288, 140, body);
}

export const projectAlt = (project) => `${project.name}: ${project.description}`;