// Generates the root README.md from profile/templates/README.md.
// `<!-- tiles: X -->` expands to every tile in group X, in registry order.
// Tiles are concatenated with NO whitespace so rows that sum to 100% stay inline.
import { readFileSync } from "node:fs";
import { SLOT } from "./cards/index.mjs";

const TEMPLATE = new URL("../templates/README.md", import.meta.url);
const BASE = "profile/dist/cards";

const attr = (value) => String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const percent = (slot) => `${+(SLOT[slot] * 100).toFixed(2)}%`;

export function tileHtml(tile) {
  const width = percent(tile.slot);
  const alt = attr(tile.alt);
  const image = tile.themed
    ? `<picture><source media="(prefers-color-scheme: dark)" srcset="${BASE}/${tile.key}-dark.svg"><img src="${BASE}/${tile.key}-light.svg" width="${width}" alt="${alt}"></picture>`
    : `<img src="${BASE}/${tile.key}.svg" width="${width}" alt="${alt}">`;
  return tile.href ? `<a href="${attr(tile.href)}">${image}</a>` : image;
}

export function renderReadme(ctx, tiles, template = readFileSync(TEMPLATE, "utf8")) {
  const used = new Set();
  let output = template.replace(/<!-- tiles: ([\w-]+) -->/g, (_, name) => {
    const group = tiles.filter((tile) => (tile.group || tile.key) === name);
    group.forEach((tile) => used.add(tile));
    return group.map(tileHtml).join("");
  });
  const orphan = tiles.filter((tile) => !used.has(tile));
  if (orphan.length) throw new Error(`tiles not placed by the README template: ${orphan.map((tile) => tile.key).join(", ")}`);
  output = output.replace(/\{\{handle\}\}/g, ctx.profile.handle);
  output = output.replace(/\{\{links\}\}/g, ctx.profile.socials
    .map((social) => `<a href="${attr(social.url)}">${attr(social.label)}</a>`)
    .join(" · "));
  return output;
}