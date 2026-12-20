import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateProfile } from "../src/stats/validate.mjs";
import { derive } from "../src/stats/derive.mjs";
import { THEMES } from "../src/render/theme.mjs";
import { allTiles } from "../src/cards/index.mjs";
import { esc, wrap } from "../src/render/svg.mjs";

const profile = validateProfile(JSON.parse(readFileSync(new URL("../data/profile.json", import.meta.url), "utf8")));
const snapshot = JSON.parse(readFileSync(new URL("../data/stats.json", import.meta.url), "utf8"));

test("profile data is valid", () => {
  assert.equal(profile.handle, "gustitriprayoga");
  assert.ok(profile.projects.length > 0);
});

test("bad handles are rejected", () => {
  assert.throws(() => validateProfile({ ...profile, handle: "not a handle" }), /valid GitHub login/);
});

test("derived stats are sane", () => {
  const stats = derive(snapshot);
  assert.ok(stats.contributionsAllTime >= 0);
  assert.ok(stats.languages.every((entry) => entry.percent >= 0 && entry.percent <= 100));
  assert.equal(stats.activityWeeks.length > 0, true);
});

test("every tile renders in both themes", () => {
  const ctx = { profile, stats: derive(snapshot), snapshot };
  for (const tile of allTiles(ctx)) {
    for (const theme of Object.values(THEMES)) {
      const svg = tile.render(theme);
      assert.match(svg, /^<svg /);
      assert.ok(svg.length < 150 * 1024);
      assert.ok(!svg.includes("undefined"));
    }
  }
});

test("text helpers escape and wrap", () => {
  assert.equal(esc('a & <b> "c"'), "a &amp; &lt;b&gt; &quot;c&quot;");
  assert.deepEqual(wrap("one two three four", 7), ["one two", "three", "four"]);
});