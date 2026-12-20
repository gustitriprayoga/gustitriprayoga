// Collects a normalized stats snapshot: GitHub profile, per-year contributions,
// last-year calendar/commit languages and live metadata for featured projects.
import { graphql } from "./client.mjs";
import { USER_META, CONTRIB, YEAR_TOTAL, REPO_META } from "./queries.mjs";

const iso = (date) => date.toISOString();

export async function collect(profile) {
  const login = profile.handle;
  const now = new Date();

  const meta = (await graphql(USER_META, { login, cursor: null })).user;
  const createdAt = new Date(meta.createdAt);

  let cursor = null;
  let repositories = [];
  let repoTotal = 0;
  do {
    const page = (await graphql(USER_META, { login, cursor })).user.repositories;
    repoTotal = page.totalCount;
    repositories = repositories.concat(page.nodes);
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (cursor);

  const publicRepos = repositories.filter((repo) => !repo.isPrivate);
  const languageBytes = new Map();
  for (const repo of publicRepos.filter((entry) => !entry.isFork)) {
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node?.name;
      if (!name) continue;
      const current = languageBytes.get(name) ?? { name, color: edge.node.color, size: 0 };
      current.size += edge.size ?? 0;
      languageBytes.set(name, current);
    }
  }

  const repos = {
    total: repoTotal,
    public: publicRepos.length,
    private: repositories.filter((repo) => repo.isPrivate).length,
    stars: repositories.filter((repo) => !repo.isPrivate && !repo.isFork).reduce((sum, repo) => sum + repo.stargazerCount, 0),
    forks: publicRepos.reduce((sum, repo) => sum + repo.forkCount, 0),
    publicLanguages: [...languageBytes.values()].sort((left, right) => right.size - left.size)
  };

  // all-time contributions: the API caps a range at one year, so walk year by year
  const allTime = { contributions: 0, commits: 0, prs: 0, issues: 0, reviews: 0, restricted: 0 };
  let recent = null;
  for (let from = new Date(createdAt); from < now; ) {
    const to = new Date(Math.min(from.getTime() + 365 * 86_400_000, now.getTime()));
    const isLast = to.getTime() >= now.getTime();
    const anchorFrom = isLast ? new Date(now.getTime() - 365 * 86_400_000) : from;
    const cc = (await graphql(CONTRIB, { login, from: iso(anchorFrom), to: iso(to) })).user.contributionsCollection;
    if (isLast) {
      recent = cc;
      const overlap = cc.contributionCalendar.weeks
        .flatMap((week) => week.contributionDays)
        .filter((day) => new Date(`${day.date}T00:00:00Z`) < from)
        .reduce((sum, day) => sum + day.contributionCount, 0);
      allTime.contributions -= overlap;
    }
    allTime.contributions += cc.contributionCalendar.totalContributions;
    allTime.commits += cc.totalCommitContributions;
    allTime.prs += cc.totalPullRequestContributions;
    allTime.issues += cc.totalIssueContributions;
    allTime.reviews += cc.totalPullRequestReviewContributions;
    allTime.restricted += cc.restrictedContributionsCount;
    from = to;
  }
  allTime.commits += allTime.restricted;

  const calendar = recent.contributionCalendar;
  const days = calendar.weeks.flatMap((week) => week.contributionDays);
  const recentStats = {
    contributions: calendar.totalContributions,
    commits: recent.totalCommitContributions + recent.restrictedContributionsCount,
    prs: recent.totalPullRequestContributions,
    issues: recent.totalIssueContributions,
    reviews: recent.totalPullRequestReviewContributions,
    restricted: recent.restrictedContributionsCount,
    days,
    languageWeights: (recent.commitContributionsByRepository || [])
      .filter((entry) => entry.repository)
      .map((entry) => ({
        weight: entry.contributions.totalCount,
        primary: entry.repository.primaryLanguage,
        edges: entry.repository.languages.edges
      }))
  };

  const yearly = [];
  for (let year = createdAt.getUTCFullYear(); year <= now.getUTCFullYear(); year += 1) {
    const from = new Date(Math.max(Date.UTC(year, 0, 1), createdAt.getTime()));
    const to = new Date(Math.min(Date.UTC(year, 11, 31, 23, 59, 59), now.getTime()));
    const cc = (await graphql(YEAR_TOTAL, { login, from: iso(from), to: iso(to) })).user.contributionsCollection;
    yearly.push({ year, count: cc.contributionCalendar.totalContributions });
  }

  const projects = {};
  for (const project of profile.projects || []) {
    if (!project.repo) continue;
    const [owner, name] = project.repo.split("/");
    try {
      const repository = (await graphql(REPO_META, { owner, name })).repository;
      if (repository) {
        projects[project.repo] = {
          stars: repository.stargazerCount,
          forks: repository.forkCount,
          language: repository.primaryLanguage?.name ?? null,
          pushedAt: repository.pushedAt
        };
      }
    } catch (error) {
      console.error(`repo meta failed for ${project.repo}: ${error.message}`);
    }
  }

  return {
    login,
    fetchedAt: now.toISOString(),
    createdAt: meta.createdAt,
    followers: meta.followers.totalCount,
    following: meta.following.totalCount,
    allTime,
    recent: recentStats,
    repos,
    yearly,
    projects
  };
}