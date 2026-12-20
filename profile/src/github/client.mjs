// Fetch client with timeout, retries and GitHub rate-limit awareness.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function retryAfterMs(response) {
  const retryAfter = response.headers.get("retry-after");
  if (retryAfter && !Number.isNaN(Number(retryAfter))) return Number(retryAfter) * 1000;
  const reset = response.headers.get("x-ratelimit-reset");
  const remaining = response.headers.get("x-ratelimit-remaining");
  if (remaining === "0" && reset) {
    const ms = Number(reset) * 1000 - Date.now();
    if (ms > 0 && ms < 15 * 60_000) return ms + 1000;
  }
  return null;
}

export async function fetchWithRetry(url, init = {}, { retries = 3, timeoutMs = 20_000, baseDelayMs = 900 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (response.status >= 500 || response.status === 429) {
        if (attempt === retries) return response;
        const wait = retryAfterMs(response) ?? baseDelayMs * 2 ** attempt + Math.random() * 300;
        await sleep(wait);
        continue;
      }
      return response;
    } catch (error) {
      lastError = error;
      if (attempt === retries) break;
      await sleep(baseDelayMs * 2 ** attempt + Math.random() * 300);
    }
  }
  throw lastError ?? new Error(`fetch failed: ${url}`);
}

export function getToken() {
  return process.env.GH_TOKEN || process.env.GITHUB_TOKEN || null;
}

export async function graphql(query, variables) {
  const token = getToken();
  if (!token) throw new Error("Set GH_TOKEN or GITHUB_TOKEN (for local runs: GH_TOKEN=$(gh auth token)).");
  const response = await fetchWithRetry("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "gustitriprayoga-profile"
    },
    body: JSON.stringify({ query, variables })
  });
  if (!response.ok) throw new Error(`GitHub GraphQL HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`);
  const payload = await response.json();
  if (payload.errors?.length && (!payload.data || !payload.data.user)) {
    throw new Error(`GitHub GraphQL errors: ${JSON.stringify(payload.errors).slice(0, 500)}`);
  }
  if (payload.errors?.length) {
    console.error(`GraphQL partial errors (continuing): ${JSON.stringify(payload.errors).slice(0, 300)}`);
  }
  return payload.data;
}