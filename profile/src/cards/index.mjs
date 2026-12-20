import { hero, heroAlt } from "./hero.mjs";
import { stats } from "./stats.mjs";
import { activity } from "./activity.mjs";
import { languages } from "./languages.mjs";
import { history } from "./history.mjs";
import { career } from "./career.mjs";
import { stack } from "./stack.mjs";
import { connect } from "./connect.mjs";
import { footer } from "./footer.mjs";
import { projectCard, projectAlt } from "./project.mjs";

export const SLOT = { full: 1, half: 0.5, third: 1 / 3, quarter: 0.25 };

export function allTiles(ctx) {
  const tiles = [
    { key: "hero", group: "hero", slot: "full", themed: true, alt: heroAlt(ctx.profile), render: (theme) => hero(ctx, theme) },
    { key: "stats", group: "stats", slot: "full", themed: true, alt: "GitHub stats", render: (theme) => stats(ctx, theme) },
    { key: "activity", group: "activity", slot: "full", themed: true, alt: "Contribution activity in the last year", render: (theme) => activity(ctx, theme) },
    { key: "languages", group: "languages", slot: "full", themed: true, alt: "Languages by commits", render: (theme) => languages(ctx, theme) },
    { key: "history", group: "history", slot: "full", themed: true, alt: "Contributions per year", render: (theme) => history(ctx, theme) },
    { key: "career", group: "career", slot: "full", themed: true, alt: "Experience, education and certification", render: (theme) => career(ctx, theme) },
    { key: "stack", group: "stack", slot: "full", themed: true, alt: "Tech stack", render: (theme) => stack(ctx, theme) },
    { key: "connect", group: "connect", slot: "full", themed: true, alt: "Connect", render: (theme) => connect(ctx, theme) },
    { key: "footer", group: "footer", slot: "full", themed: true, alt: "Thanks for visiting", render: (theme) => footer(ctx, theme) }
  ];

  for (const project of ctx.profile.projects) {
    const slug = project.repo ? project.repo.split("/")[1] : project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    tiles.push({
      key: `project-${slug}`,
      group: "projects",
      slot: "third",
      themed: true,
      href: project.url || (project.repo ? `https://github.com/${project.repo}` : null),
      alt: projectAlt(project),
      render: (theme) => projectCard(ctx, theme, project)
    });
  }

  return tiles;
}