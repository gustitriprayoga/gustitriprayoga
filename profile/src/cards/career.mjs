import { card, circle, rect, text } from "../render/svg.mjs";

export function career(ctx, theme) {
  const { profile } = ctx;
  const experience = profile.experience.slice(0, 2);
  const education = profile.education.slice(0, 1);
  const certification = profile.certifications.slice(0, 1);

  const experienceBody = experience.map((entry, index) => {
    const y = 76 + index * 44;
    const title = entry.role || entry.company;
    const detail = [entry.note, entry.company && entry.role ? entry.company : null, entry.start || entry.end ? `${entry.start ?? ""}${entry.start && entry.end ? " – " : ""}${entry.end ?? "Present"}` : null]
      .filter(Boolean).join(" · ");
    return [
      circle(34, y - 4, 3.5, { fill: theme.accent }),
      text(50, y, title, { size: 14, weight: 600, fill: theme.text }),
      detail ? text(50, y + 18, detail, { size: 11, fill: theme.muted }) : ""
    ].join("");
  }).join("");

  const educationBody = education.map((entry, index) => {
    const y = 76 + index * 44;
    return [
      circle(474, y - 4, 3.5, { fill: theme.accent2 }),
      text(490, y, entry.degree || entry.school, { size: 14, weight: 600, fill: theme.text }),
      entry.school || entry.year ? text(490, y + 18, [entry.school, entry.year].filter(Boolean).join(" · "), { size: 11, fill: theme.muted }) : ""
    ].join("");
  }).join("");

  const certificationBody = certification.map((entry) => [
    circle(474, 142, 3.5, { fill: theme.accent2 }),
    text(490, 146, entry.name, { size: 13, weight: 600, fill: theme.text }),
    entry.issuer || entry.year ? text(490, 164, [entry.issuer, entry.year].filter(Boolean).join(" · "), { size: 11, fill: theme.muted }) : ""
  ].join("")).join("");

  const divider = rect(446, 44, 1, 136, { fill: theme.stroke });
  const labels = [
    text(28, 44, "EXPERIENCE", { size: 10, weight: 700, fill: theme.faint, letter: 1.4 }),
    text(474, 44, "EDUCATION", { size: 10, weight: 700, fill: theme.faint, letter: 1.4 }),
    text(474, 126, "CERTIFICATION", { size: 10, weight: 700, fill: theme.faint, letter: 1.4 })
  ].join("");

  return card(theme, 880, 204, experienceBody + educationBody + certificationBody + divider + labels);
}