import { FaGithub } from "react-icons/fa";
import { cn } from "@/lib/utils";
import type { ContributionDay, GitHubPageData } from "@/lib/github";

// Replaces the taller GitHubStats section (kept, commented out in src/app/page.tsx).

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Short forms for the KPI card, so the value stays one line on phones.
const LANGUAGE_SHORT: Record<string, string> = {
  TypeScript: "TS",
  JavaScript: "JS",
  Python: "Py",
  "C#": "C#",
  "C++": "C++",
  Java: "Java",
  HTML: "HTML",
  CSS: "CSS",
  SCSS: "SCSS",
  Go: "Go",
  Rust: "Rust",
  Kotlin: "Kt",
  Swift: "Swift",
  PHP: "PHP",
  Ruby: "Ruby",
  Dart: "Dart",
  Shell: "Sh",
  "Jupyter Notebook": "ipynb",
};

// Indigo Sky palette, darkest first (matches the order of the languages).
const LANGUAGE_COLORS = [
  "bg-accent-600",
  "bg-accent2-500",
  "bg-accent2-300",
  "bg-[rgb(var(--p-periwinkle))]",
  "bg-[rgb(var(--p-sky))]",
];

const LEVEL_CLASSES = [
  "bg-accent-500/[0.07] dark:bg-white/[0.06]",
  "bg-accent2-300/60",
  "bg-accent2-300",
  "bg-accent2-500",
  "bg-accent-600",
];

function levelFor(count: number) {
  if (count <= 0) return 0;
  if (count < 3) return 1;
  if (count < 6) return 2;
  if (count < 10) return 3;
  return 4;
}

type Cell = { date: string; count: number } | null;

/** Group days into Sunday-first week columns, padding the first and last week. */
function toWeeks(days: ContributionDay[]): Cell[][] {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  // Last 53 weeks at most, like GitHub's own calendar.
  const recent = sorted.slice(-371);
  const weeks: Cell[][] = [];
  let week: Cell[] = [];
  for (const day of recent) {
    const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
    if (weekday === 0 && week.length) {
      weeks.push(week);
      week = [];
    }
    if (!week.length) for (let i = 0; i < weekday; i++) week.push(null);
    week.push({ date: day.date, count: day.contributionCount });
  }
  if (week.length) {
    while (week.length < 7) week.push(null);
    weeks.push(week);
  }
  return weeks.slice(-53);
}

/** Month label for a week column: shown on the week that holds the 1st..7th. */
function monthLabel(week: Cell[], index: number): string | null {
  const first = week.find((c) => c);
  if (!first) return null;
  const d = new Date(`${first.date}T00:00:00Z`);
  if (index === 0) return d.getUTCDate() <= 21 ? MONTHS[d.getUTCMonth()] : null;
  return d.getUTCDate() <= 7 ? MONTHS[d.getUTCMonth()] : null;
}

function timeAgo(iso: string, now: Date): string {
  const minutes = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `${Math.max(1, minutes)}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d`;
  const weeks = Math.round(days / 7);
  if (weeks < 5) return `${weeks}w`;
  return `${Math.round(days / 30)}mo`;
}

function formatDay(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

export function GitHubActivity({ data }: { data: GitHubPageData }) {
  const {
    username,
    user,
    stats,
    contributions,
    contributionStats,
    languages,
    recentActivity,
    contributionsAreLive,
    generatedAt,
  } = data;
  const now = new Date(generatedAt);
  const profileUrl = user?.html_url || `https://github.com/${username}`;
  const weeks = toWeeks(contributions);
  // On phones only the most recent ~5 months fit, so older weeks are hidden.
  const mobileStart = Math.max(0, weeks.length - 22);
  const topLanguage = languages.find((l) => l.name !== "Other");

  const kpis = [
    {
      value: contributionsAreLive ? contributionStats.totalContributions.toLocaleString("en-US") : "—",
      label: "Contributions",
      title: "Contributions in the last year",
    },
    {
      value: user ? String(user.public_repos) : stats.totalRepos ? String(stats.totalRepos) : "—",
      label: "Public repos",
    },
    {
      value: contributionsAreLive ? `${contributionStats.longestStreak} d` : "—",
      label: "Longest streak",
      title: "Longest run of days with at least one contribution, last 12 months",
    },
    {
      value: topLanguage ? LANGUAGE_SHORT[topLanguage.name] || topLanguage.name : "—",
      label: "Top language",
      title: topLanguage?.name,
    },
  ];

  return (
    <section
      id="github-activity"
      aria-labelledby="github-activity-title"
      className="w-full px-4 py-10 md:py-12 lg:min-h-[calc(100svh-6rem)] lg:flex lg:items-center"
    >
      <div className="container mx-auto max-w-6xl md:px-10 w-full">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5 md:mb-6">
          <div>
            <p className="font-mono text-accent-600 dark:text-accent-400 text-xs sm:text-sm tracking-widest uppercase mb-1.5">
              03 — Activity
            </p>
            <h2
              id="github-activity-title"
              className="font-mono font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-gray-900 dark:text-white"
            >
              Coding in <span className="text-gradient">public</span>
            </h2>
          </div>
          <a
            href={profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="gradient-border inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-sm font-semibold text-gray-900 dark:text-white shadow-sm hover:-translate-y-0.5 transition-transform"
          >
            <FaGithub className="w-4 h-4" aria-hidden />@{username}
          </a>
        </div>

        {/* KPI cards */}
        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-3 md:mb-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              title={kpi.title}
              className="gradient-border rounded-2xl px-4 py-3 md:px-5 md:py-4 flex flex-col-reverse"
            >
              <dt className="font-mono text-[11px] md:text-xs tracking-widest uppercase text-gray-600 dark:text-gray-400 mt-1">
                {kpi.label}
              </dt>
              <dd className="font-mono font-bold text-2xl md:text-3xl text-gradient leading-tight w-fit">
                {kpi.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* Heatmap */}
        <div className="gradient-border rounded-2xl px-4 py-4 md:px-6 md:py-5 mb-3 md:mb-4">
          <div
            className="flex gap-[3px] pt-5"
            role="img"
            aria-label={
              contributionsAreLive
                ? `${contributionStats.totalContributions} contributions in the last year`
                : "Contribution calendar unavailable"
            }
          >
            {weeks.map((week, wi) => {
              const label = monthLabel(week, wi);
              return (
                <div
                  key={wi}
                  className={cn("relative flex-1 min-w-0 flex-col gap-[3px]", wi < mobileStart ? "hidden sm:flex" : "flex")}
                >
                  {label && (
                    <span className="absolute -top-5 left-0 font-mono text-[10px] md:text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {label}
                    </span>
                  )}
                  {week.map((cell, di) => (
                    <div
                      key={di}
                      title={
                        cell
                          ? `${contributionsAreLive ? cell.count : 0} contribution${cell.count === 1 ? "" : "s"} on ${formatDay(cell.date)}`
                          : undefined
                      }
                      className={cn(
                        "aspect-square w-full rounded-[2px]",
                        cell && LEVEL_CLASSES[contributionsAreLive ? levelFor(cell.count) : 0],
                      )}
                    />
                  ))}
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1.5" aria-hidden>
              <span className="mr-1">Less</span>
              {LEVEL_CLASSES.map((cls) => (
                <span key={cls} className={cn("w-3 h-3 rounded-[2px]", cls)} />
              ))}
              <span className="ml-1">More</span>
            </div>
            <span>
              {contributionsAreLive ? "Live data · refreshed hourly" : "GitHub data unavailable right now"}
            </span>
          </div>
        </div>

        {/* Languages + recent activity */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          <div className="gradient-border rounded-2xl px-4 py-4 md:px-5">
            <h3 className="font-mono text-xs tracking-widest uppercase text-gray-600 dark:text-gray-400 mb-3">
              Top languages
            </h3>
            {languages.length ? (
              <>
                <div className="flex h-2.5 gap-[3px] overflow-hidden rounded-full mb-3">
                  {languages.map((lang, i) => (
                    <div
                      key={lang.name}
                      className={cn("h-full", LANGUAGE_COLORS[i % LANGUAGE_COLORS.length])}
                      style={{ width: `${lang.percent}%` }}
                      title={`${lang.name} ${lang.percent}%`}
                    />
                  ))}
                </div>
                <ul className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-sm text-gray-800 dark:text-gray-200">
                  {languages.map((lang, i) => (
                    <li key={lang.name} className="flex items-center gap-1.5">
                      <span className={cn("w-2.5 h-2.5 rounded-full", LANGUAGE_COLORS[i % LANGUAGE_COLORS.length])} aria-hidden />
                      {lang.name}
                      <span className="text-gray-500 dark:text-gray-400 text-xs">{Math.round(lang.percent)}%</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="font-mono text-sm text-gray-600 dark:text-gray-400">Language data unavailable right now.</p>
            )}
          </div>

          <div className="gradient-border rounded-2xl px-4 py-4 md:px-5">
            <h3 className="font-mono text-xs tracking-widest uppercase text-gray-600 dark:text-gray-400 mb-3">
              Recent
            </h3>
            {recentActivity.length ? (
              <ul className="space-y-2 font-mono text-sm">
                {recentActivity.map((item) => (
                  <li key={`${item.action}-${item.repo}`} className="flex items-center gap-3">
                    <span className="w-2 h-2 rounded-full bg-accent-600 dark:bg-accent-400 shrink-0" aria-hidden />
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-0 truncate text-gray-800 dark:text-gray-200 hover:text-accent-600 dark:hover:text-accent-400"
                    >
                      {item.action} <strong className="font-semibold text-gray-900 dark:text-white">{item.repo}</strong>
                    </a>
                    <time dateTime={item.createdAt} className="text-xs text-gray-500 dark:text-gray-400 shrink-0">
                      {timeAgo(item.createdAt, now)}
                    </time>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="font-mono text-sm text-gray-600 dark:text-gray-400">
                No recent public activity to show.{" "}
                <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  See the profile
                </a>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
