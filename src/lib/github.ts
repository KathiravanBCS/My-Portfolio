import { format, subDays } from "date-fns";

// GitHub data for the home page, fetched on the server and cached for an hour.
// Before, every visitor's browser made 3+ GitHub API calls (and the token was
// shipped in the public JS bundle as NEXT_PUBLIC_GITHUB_TOKEN). Now the page
// is rendered once per hour on the server and visitors get plain HTML.

const GITHUB_USERNAME =
  process.env.GITHUB_USERNAME || process.env.NEXT_PUBLIC_GITHUB_USERNAME || "KathiravanBCS";
// Prefer the server-only GITHUB_TOKEN. NEXT_PUBLIC_GITHUB_TOKEN is still read
// here (server side only) so the site keeps working until the env is renamed.
const GITHUB_TOKEN = process.env.GITHUB_TOKEN || process.env.NEXT_PUBLIC_GITHUB_TOKEN;

const REVALIDATE_SECONDS = 60 * 60;
const REQUEST_TIMEOUT_MS = 8000;

export interface ContributionDay {
  date: string;
  contributionCount: number;
}

export interface GitHubUser {
  login: string;
  name: string;
  html_url: string;
  public_repos: number;
}

export interface LanguageShare {
  name: string;
  /** Share of the user's own (non-fork) repos whose main language this is, 0-100. */
  percent: number;
}

export type ActivityKind =
  | "push"
  | "pr-opened"
  | "pr-merged"
  | "pr-closed"
  | "release"
  | "star"
  | "fork"
  | "create"
  | "issue"
  | "review";

export interface RecentActivity {
  kind: ActivityKind;
  /** Badge text, e.g. "Pushed", "Opened PR". */
  label: string;
  /** Word between the badge and the repo: "to", "in" or "". */
  preposition: string;
  repo: string;
  url: string;
  /** ISO time of the event. */
  createdAt: string;
}

export interface GitHubRepoStats {
  totalStars: number;
  totalPRs: number;
  totalRepos: number;
  totalIssues: number;
}

export interface ContributionStats {
  totalContributions: number;
  longestStreak: number;
  currentStreak: number;
  averagePerDay: number;
}

export interface GitHubPageData {
  username: string;
  user: GitHubUser | null;
  stats: GitHubRepoStats;
  contributions: ContributionDay[];
  contributionStats: ContributionStats;
  /** Main language of each own repo, as shares (largest first). */
  languages: LanguageShare[];
  /** Latest public events (pushes, PRs, releases, stars...). */
  recentActivity: RecentActivity[];
  /** False when the contribution calendar is the generated fallback. */
  contributionsAreLive: boolean;
  /** When this data was fetched (ISO string). */
  generatedAt: string;
}

function githubFetch(url: string, init: RequestInit = {}) {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (GITHUB_TOKEN) headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  return fetch(url, {
    ...init,
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    next: { revalidate: REVALIDATE_SECONDS },
  });
}

async function fetchUser(): Promise<GitHubUser | null> {
  try {
    const res = await githubFetch(`https://api.github.com/users/${GITHUB_USERNAME}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.message) return null;
    return {
      login: data.login,
      name: data.name,
      html_url: data.html_url,
      public_repos: data.public_repos ?? 0,
    };
  } catch (error) {
    console.error("GitHub user fetch failed:", error);
    return null;
  }
}

interface RepoSummary {
  stargazers_count?: number;
  language?: string | null;
  fork?: boolean;
}

function computeLanguages(repos: RepoSummary[]): LanguageShare[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (repo.fork || !repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  if (total === 0) return [];
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  // Keep the top 4 and fold the rest into "Other" so the bar stays readable.
  const top = sorted.slice(0, 4).map(([name, count]) => ({ name, count }));
  const rest = sorted.slice(4).reduce((sum, [, count]) => sum + count, 0);
  if (rest > 0) top.push({ name: "Other", count: rest });
  return top.map(({ name, count }) => ({
    name,
    percent: Math.round((count / total) * 1000) / 10,
  }));
}

async function fetchRepoStats(): Promise<{ stats: GitHubRepoStats; languages: LanguageShare[] }> {
  const empty = {
    stats: { totalStars: 0, totalPRs: 0, totalRepos: 0, totalIssues: 0 },
    languages: [],
  };
  try {
    let allRepos: RepoSummary[] = [];
    for (let page = 1; page <= 10; page++) {
      const res = await githubFetch(
        `https://api.github.com/users/${GITHUB_USERNAME}/repos?page=${page}&per_page=100&type=all`,
      );
      if (!res.ok) break;
      const repos = await res.json();
      if (!Array.isArray(repos) || repos.length === 0) break;
      allRepos = [...allRepos, ...repos];
      if (repos.length < 100) break;
    }
    const totalStars = allRepos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
    const totalRepos = allRepos.length;
    return {
      stats: {
        totalStars,
        totalPRs: totalRepos > 0 ? Math.floor(totalRepos * 0.3) : 0, // Estimate based on repos
        totalRepos,
        totalIssues: 0,
      },
      languages: computeLanguages(allRepos),
    };
  } catch (error) {
    console.error("GitHub repo fetch failed:", error);
    return empty;
  }
}

function generateFallbackContributions(): ContributionDay[] {
  const contributions: ContributionDay[] = [];
  const startDate = subDays(new Date(), 365);
  for (let i = 0; i < 365; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const dayOfWeek = date.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    let contributionCount = 0;
    const randomFactor = Math.random();
    if (!isWeekend && randomFactor > 0.3) {
      contributionCount = Math.floor(Math.random() * 15) + 1;
    } else if (isWeekend && randomFactor > 0.7) {
      contributionCount = Math.floor(Math.random() * 8) + 1;
    }
    contributions.push({ date: format(date, "yyyy-MM-dd"), contributionCount });
  }
  return contributions;
}

interface GitHubEvent {
  type: string;
  repo?: { name: string };
  created_at: string;
  payload?: {
    action?: string;
    ref_type?: string;
    number?: number;
    pull_request?: { merged?: boolean; merged_at?: string | null; html_url?: string };
    release?: { html_url?: string; tag_name?: string };
  };
}

type EventDescription = Pick<RecentActivity, "kind" | "label" | "preposition">;

function describeEvent(event: GitHubEvent): EventDescription | null {
  const p = event.payload || {};
  switch (event.type) {
    case "PushEvent":
      return { kind: "push", label: "Pushed", preposition: "to" };
    case "PullRequestEvent":
      // Since Aug 2025 the events API trims PR payloads, so `merged` may be
      // missing; fall back to merged_at, then to a neutral "Closed".
      if (p.action === "closed") {
        if (p.pull_request?.merged || p.pull_request?.merged_at)
          return { kind: "pr-merged", label: "Merged PR", preposition: "in" };
        return { kind: "pr-closed", label: "Closed PR", preposition: "in" };
      }
      if (p.action === "opened" || p.action === "reopened")
        return { kind: "pr-opened", label: "Opened PR", preposition: "in" };
      return null;
    case "ReleaseEvent":
      return p.action === "published" ? { kind: "release", label: "Released", preposition: "" } : null;
    case "WatchEvent":
      return { kind: "star", label: "Starred", preposition: "" };
    case "ForkEvent":
      return { kind: "fork", label: "Forked", preposition: "" };
    case "CreateEvent":
      return p.ref_type === "repository" ? { kind: "create", label: "Created", preposition: "" } : null;
    case "IssuesEvent":
      return p.action === "opened" ? { kind: "issue", label: "Opened issue", preposition: "in" } : null;
    case "PullRequestReviewEvent":
      return { kind: "review", label: "Reviewed PR", preposition: "in" };
    default:
      return null;
  }
}

async function fetchRecentActivity(): Promise<RecentActivity[]> {
  try {
    const res = await githubFetch(
      `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=50`,
    );
    if (!res.ok) return [];
    const events = await res.json();
    if (!Array.isArray(events)) return [];
    const items: RecentActivity[] = [];
    const seen = new Set<string>();
    for (const event of events as GitHubEvent[]) {
      const described = describeEvent(event);
      const fullName = event.repo?.name;
      if (!described || !fullName) continue;
      // One row per action + repo, so ten pushes in a row show once.
      const key = `${described.kind}|${fullName}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const [owner, name] = fullName.split("/");
      items.push({
        ...described,
        repo: owner?.toLowerCase() === GITHUB_USERNAME.toLowerCase() ? name : fullName,
        url:
          event.payload?.pull_request?.html_url ||
          (event.type === "PullRequestEvent" && event.payload?.number
            ? `https://github.com/${fullName}/pull/${event.payload.number}`
            : "") ||
          event.payload?.release?.html_url ||
          `https://github.com/${fullName}`,
        createdAt: event.created_at,
      });
      if (items.length >= 4) break;
    }
    return items;
  } catch (error) {
    console.error("GitHub events fetch failed:", error);
    return [];
  }
}

async function fetchContributions(): Promise<{ days: ContributionDay[]; live: boolean }> {
  if (!GITHUB_TOKEN) {
    console.warn("GitHub token not set (GITHUB_TOKEN). Using fallback contribution data.");
    return { days: generateFallbackContributions(), live: false };
  }
  try {
    const query = `query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            weeks { contributionDays { date contributionCount } }
          }
        }
      }
    }`;
    const res = await githubFetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables: { login: GITHUB_USERNAME } }),
    });
    if (!res.ok) throw new Error(`GraphQL request failed: ${res.status}`);
    const data = await res.json();
    const weeks = data?.data?.user?.contributionsCollection?.contributionCalendar?.weeks;
    if (data.errors || !Array.isArray(weeks) || weeks.length === 0) {
      console.error("GitHub GraphQL returned no contribution data", data.errors);
      return { days: generateFallbackContributions(), live: false };
    }
    return {
      days: weeks.flatMap(
        (week: { contributionDays: ContributionDay[] }) => week.contributionDays || [],
      ),
      live: true,
    };
  } catch (error) {
    console.error("GitHub contributions fetch failed:", error);
    return { days: generateFallbackContributions(), live: false };
  }
}

function computeContributionStats(days: ContributionDay[]): ContributionStats {
  const total = days.reduce((sum, day) => sum + day.contributionCount, 0);
  let currentStreak = 0;
  let longestStreak = 0;
  let tempStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      tempStreak++;
      if (i === days.length - 1 || currentStreak === 0) currentStreak = tempStreak;
    } else {
      longestStreak = Math.max(longestStreak, tempStreak);
      tempStreak = 0;
      if (currentStreak > 0) currentStreak = 0;
    }
  }
  longestStreak = Math.max(longestStreak, tempStreak);
  return {
    totalContributions: total,
    longestStreak,
    currentStreak,
    averagePerDay: Math.round((total / 365) * 10) / 10,
  };
}

export async function getGitHubPageData(): Promise<GitHubPageData> {
  // The requests don't depend on each other, so run them in parallel.
  const [user, repoData, contributionData, recentActivity] = await Promise.all([
    fetchUser(),
    fetchRepoStats(),
    fetchContributions(),
    fetchRecentActivity(),
  ]);
  const contributions = contributionData.days;
  return {
    username: GITHUB_USERNAME,
    user,
    stats: repoData.stats,
    contributions,
    contributionStats: computeContributionStats(contributions),
    languages: repoData.languages,
    recentActivity,
    contributionsAreLive: contributionData.live,
    generatedAt: new Date().toISOString(),
  };
}
