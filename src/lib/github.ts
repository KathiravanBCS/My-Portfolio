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
    return { login: data.login, name: data.name, html_url: data.html_url };
  } catch (error) {
    console.error("GitHub user fetch failed:", error);
    return null;
  }
}

async function fetchRepoStats(): Promise<GitHubRepoStats> {
  const empty = { totalStars: 0, totalPRs: 0, totalRepos: 0, totalIssues: 0 };
  try {
    let allRepos: Array<{ stargazers_count?: number }> = [];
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
      totalStars,
      totalPRs: totalRepos > 0 ? Math.floor(totalRepos * 0.3) : 0, // Estimate based on repos
      totalRepos,
      totalIssues: 0,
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

async function fetchContributions(): Promise<ContributionDay[]> {
  if (!GITHUB_TOKEN) {
    console.warn("GitHub token not set (GITHUB_TOKEN). Using fallback contribution data.");
    return generateFallbackContributions();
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
      return generateFallbackContributions();
    }
    return weeks.flatMap(
      (week: { contributionDays: ContributionDay[] }) => week.contributionDays || [],
    );
  } catch (error) {
    console.error("GitHub contributions fetch failed:", error);
    return generateFallbackContributions();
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
  // The three requests don't depend on each other, so run them in parallel.
  const [user, stats, contributions] = await Promise.all([
    fetchUser(),
    fetchRepoStats(),
    fetchContributions(),
  ]);
  return {
    username: GITHUB_USERNAME,
    user,
    stats,
    contributions,
    contributionStats: computeContributionStats(contributions),
    generatedAt: new Date().toISOString(),
  };
}
