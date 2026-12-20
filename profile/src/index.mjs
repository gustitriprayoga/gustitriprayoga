#!/usr/bin/env node
// Fetch -> derive -> render SVG cards (light/dark) -> generate README.md.
// Flags: --offline (render from data/stats.json), --only=<key prefix>
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { THEMES } from "./render/theme.mjs";
import { allTiles } from "./cards/index.mjs";
import { derive } from "./stats/derive.mjs";
import { validateProfile } from "./stats/validate.mjs";
import { renderReadme } from "./readme.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA = path.join(ROOT, "data");
const OUT = path.join(ROOT, "dist", "cards");
const SNAPSHOT = path.join(DATA, "stats.json");
const SIZE_BUDGET = 150 * 1024; // per SVG

const OFFLINE = process.argv.includes("--offline");
const ONLY = process.argv.find((arg) => arg.startsWith("--only="))?.slice(7) ?? null;

async function readSnapshot() {
  try {
    return JSON.parse(await readFile(SNAPSHOT, "utf8"));
  } catch {
    return null;
  }
}

const profile = validateProfile(JSON.parse(await readFile(path.join(DATA, "profile.json"), "utf8")));

let snapshot;
if (OFFLINE) {
  snapshot = await readSnapshot();
  if (!snapshot) {
    console.error("--offline given but no data/stats.json snapshot exists.");
    process.exit(1);
  }
} else {
  try {
    const { collect } = await import("./github/collect.mjs");
    snapshot = await collect(profile);
    await writeFile(SNAPSHOT, `${JSON.stringify(snapshot, null, 2)}\n`);
  } catch (error) {
    console.error(`Fetch failed: ${error.message}`);
    snapshot = await readSnapshot();
    if (!snapshot) {
      console.error("No snapshot to fall back to. Failing.");
      process.exit(1);
    }
    console.error("WARNING: rendering from last-good snapshot (data/stats.json).");
  }
}

const stats = derive(snapshot);
const ctx = { profile, stats, snapshot };

await mkdir(OUT, { recursive: true });

const tiles = allTiles(ctx);
for (const tile of tiles) {
  if (ONLY && !tile.key.startsWith(ONLY)) continue;
  for (const theme of Object.values(THEMES)) {
    const svg = tile.render(theme);
    if (Buffer.byteLength(svg) > SIZE_BUDGET) {
      console.error(`Tile ${tile.key}-${theme.name} is larger than the ${SIZE_BUDGET / 1024} KB budget.`);
      process.exit(1);
    }
    await writeFile(path.join(OUT, `${tile.key}-${theme.name}.svg`), svg);
  }
}

if (!ONLY) {
  const readme = renderReadme(ctx, tiles);
  await writeFile(path.join(ROOT, "..", "README.md"), readme);
  console.log(`Rendered ${tiles.length} tiles and README.md (${stats.contributionsAllTime} contributions).`);
} else {
  console.log(`Rendered tiles matching ${ONLY}.`);
}