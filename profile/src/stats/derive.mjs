// Turns the raw snapshot into display-ready numbers.
const LANGUAGE_COLORS = {
  PHP: "#4F5D95",
  Blade: "#F7523F",
  TypeScript: "#3178C6",
  JavaScript: "#F1E05A",
  Kotlin: "#A97BFF",
  Rust: "#DEA584",
  Go: "#00ADD8",
  Python: "#3572A5",
  Lua: "#000080",
  HTML: "#E34C26",
  CSS: "#563D7C",
  Shell: "#89E051",
  Dockerfile: "#384D54"
};

function colorFor(name, fallback) {
  return fallback || LANGUAGE_COLORS[name] || "#8B98A9";
}

export function derive(snapshot) {
  const weighted = new Map();
  for (const entry of snapshot.recent?.languageWeights ?? []) {
    if (!entry.weight) continue;
    const edges = entry.edges?.length
      ? entry.edges
      : entry.primary
        ? [{ node: entry.primary, size: 1 }]
        : [];
    const totalSize = edges.reduce((sum, edge) => sum + (edge.size ?? 0), 0) || 1;
    for (const edge of edges) {
      const name = edge.node?.name;
      if (!name) continue;
      const share = (edge.size ?? 0) / totalSize;
      if (share <= 0) continue;
      const current = weighted.get(name) ?? { name, color: colorFor(name, edge.node?.color), weight: 0 };
      current.weight += entry.weight * share;
      weighted.set(name, current);
    }
  }

  let languageSource = "commit";
  if (weighted.size === 0) {
    languageSource = "repo";
    for (const entry of snapshot.repos?.publicLanguages ?? []) {
      if (!entry.size) continue;
      weighted.set(entry.name, { name: entry.name, color: colorFor(entry.name, entry.color), weight: entry.size });
    }
  }

  const allLanguages = [...weighted.values()].sort((left, right) => right.weight - left.weight);
  const languageTotal = allLanguages.reduce((sum, entry) => sum + entry.weight, 0) || 1;
  const languages = allLanguages.slice(0, 6).map((entry) => ({
    name: entry.name,
    color: entry.color,
    percent: Math.round((entry.weight / languageTotal) * 100)
  }));
  // make the visible shares add up to 100
  if (languages.length) {
    const seen = languages.reduce((sum, entry) => sum + entry.percent, 0);
    languages[0].percent += Math.max(0, 100 - seen);
  }

  const days = snapshot.recent?.days ?? [];
  const sorted = [...days].sort((left, right) => left.date.localeCompare(right.date));
  let longest = 0;
  let run = 0;
  for (const day of sorted) {
    if (day.contributionCount > 0) {
      run += 1;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }
  let current = 0;
  for (let index = sorted.length - 1; index >= 0; index -= 1) {
    if (sorted[index].contributionCount > 0) current += 1;
    else break;
  }

  const yearly = snapshot.yearly ?? [];
  const yearlyMax = Math.max(1, ...yearly.map((entry) => entry.count));

  return {
    contributionsAllTime: snapshot.allTime?.contributions ?? 0,
    contributionsRecent: snapshot.recent?.contributions ?? 0,
    commitsRecent: snapshot.recent?.commits ?? 0,
    reposPublic: snapshot.repos?.public ?? 0,
    reposPrivate: snapshot.repos?.private ?? 0,
    reposTotal: snapshot.repos?.total ?? 0,
    stars: snapshot.repos?.stars ?? 0,
    followers: snapshot.followers ?? 0,
    following: snapshot.following ?? 0,
    currentStreak: current,
    longestStreak: longest,
    languages,
    languageSource,
    yearly,
    yearlyMax,
    activityDays: sorted,
    activityWeeks: chunkWeeks(sorted)
  };
}

// GitHub returns weeks already, but the snapshot flattens them; rebuild a
// calendar grid that starts on Sunday and ends on the latest day.
function chunkWeeks(days) {
  if (!days.length) return [];
  const first = new Date(`${days[0].date}T00:00:00Z`);
  const lead = first.getUTCDay(); // 0 = Sunday
  const cells = [...Array(lead).fill(null), ...days];
  const weeks = [];
  for (let index = 0; index < cells.length; index += 7) weeks.push(cells.slice(index, index + 7));
  return weeks;
}