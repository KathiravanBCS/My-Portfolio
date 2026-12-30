import type { IconType } from "react-icons";
import { FaGithub } from "react-icons/fa";
import { NextSectionArrow } from "@/components/home/NextSectionArrow";
import {
  GoCode,
  GoCodeReview,
  GoFlame,
  GoGitCommit,
  GoGitMerge,
  GoGitPullRequest,
  GoGitPullRequestClosed,
  GoIssueOpened,
  GoRepo,
  GoRepoForked,
  GoStar,
  GoTag,
} from "react-icons/go";
import { cn } from "@/lib/utils";
import type {
  ActivityKind,
  ContributionDay,
  GitHubPageData,
  LanguageShare,
} from "@/lib/github";

// Replaces the taller GitHubStats section (kept, commented out in src/app/page.tsx).

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const LANGUAGE_SHORT: Record<string, string> = {
  TypeScript: "TS",
  JavaScript: "JS",
  Python: "Py",
  Kotlin: "Kt",
  Shell: "Sh",
  "Jupyter Notebook": "ipynb",
};

// Each language's own brand colour (GitHub linguist where there is no official one).
const LANGUAGE_COLORS: Record<string, string> = {
  JavaScript: "#B8860B",
  TypeScript: "#3178C6",
  HTML: "#E34F26",
  CSS: "#264DE4",
  Python: "#3776AB",
  Java: "#B07219",
  "C#": "#178600",
  "C++": "#F34B7D",
  C: "#555555",
  Go: "#00ADD8",
  Rust: "#DEA584",
  PHP: "#4F5D95",
  Ruby: "#701516",
  Shell: "#89E051",
  SCSS: "#C6538C",
  Vue: "#41B883",
  Kotlin: "#A97BFF",
  Swift: "#F05138",
  Dart: "#00B4AB",
  MDX: "#FCB32C",
  Dockerfile: "#384D54",
  "Jupyter Notebook": "#DA5B0B",
  Other: "#A9ADC9",
};
const FALLBACK_LANGUAGE_COLOR = "#8E93B5";

function languageColor(name: string) {
  return LANGUAGE_COLORS[name] || FALLBACK_LANGUAGE_COLOR;
}

const LEVEL_CLASSES = [
  "bg-accent-500/[0.08] dark:bg-white/[0.06]",
  "bg-accent2-300/60",
  "bg-accent2-300",
  "bg-accent2-500",
  "bg-accent-600 dark:bg-accent-500 dark:shadow-[0_0_8px_rgb(var(--p-violet)/0.7)]",
];

// Every event type gets its own colour (badge + icon), readable in light and dark mode.
const TONES = {
  blue: {
    badge: "bg-blue-500/15 text-blue-700 border-blue-500/40 dark:bg-blue-400/15 dark:text-blue-300 dark:border-blue-400/40",
    icon: "text-blue-600 dark:text-blue-400",
  },
  amber: {
    badge: "bg-amber-500/20 text-amber-800 border-amber-600/40 dark:bg-amber-400/15 dark:text-amber-300 dark:border-amber-400/40",
    icon: "text-amber-600 dark:text-amber-400",
  },
  red: {
    badge: "bg-red-500/15 text-red-700 border-red-500/40 dark:bg-red-400/15 dark:text-red-300 dark:border-red-400/40",
    icon: "text-red-600 dark:text-red-400",
  },
  purple: {
    badge: "bg-purple-500/15 text-purple-700 border-purple-500/40 dark:bg-purple-400/15 dark:text-purple-300 dark:border-purple-400/40",
    icon: "text-purple-600 dark:text-purple-400",
  },
  green: {
    badge: "bg-emerald-500/15 text-emerald-800 border-emerald-600/40 dark:bg-emerald-400/15 dark:text-emerald-300 dark:border-emerald-400/40",
    icon: "text-emerald-600 dark:text-emerald-400",
  },
  pink: {
    badge: "bg-pink-500/15 text-pink-700 border-pink-500/40 dark:bg-pink-400/15 dark:text-pink-300 dark:border-pink-400/40",
    icon: "text-pink-600 dark:text-pink-400",
  },
  cyan: {
    badge: "bg-cyan-500/15 text-cyan-800 border-cyan-600/40 dark:bg-cyan-400/15 dark:text-cyan-300 dark:border-cyan-400/40",
    icon: "text-cyan-600 dark:text-cyan-400",
  },
  orange: {
    badge: "bg-orange-500/15 text-orange-800 border-orange-600/40 dark:bg-orange-400/15 dark:text-orange-300 dark:border-orange-400/40",
    icon: "text-orange-600 dark:text-orange-400",
  },
  indigo: {
    badge: "bg-indigo-500/15 text-indigo-700 border-indigo-500/40 dark:bg-indigo-400/15 dark:text-indigo-300 dark:border-indigo-400/40",
    icon: "text-indigo-600 dark:text-indigo-400",
  },
};

const ACTIVITY_STYLE: Record<ActivityKind, { icon: IconType; tone: (typeof TONES)[keyof typeof TONES] }> = {
  push: { icon: GoGitCommit, tone: TONES.blue },
  "pr-opened": { icon: GoGitPullRequest, tone: TONES.amber },
  "pr-merged": { icon: GoGitMerge, tone: TONES.purple },
  "pr-closed": { icon: GoGitPullRequestClosed, tone: TONES.red },
  release: { icon: GoTag, tone: TONES.green },
  star: { icon: GoStar, tone: TONES.pink },
  fork: { icon: GoRepoForked, tone: TONES.cyan },
  create: { icon: GoRepo, tone: TONES.indigo },
  issue: { icon: GoIssueOpened, tone: TONES.orange },
  review: { icon: GoCodeReview, tone: TONES.indigo },
};

const CARD = "gradient-border rounded-2xl shadow-sm dark:shadow-[0_8px_30px_-12px_rgb(var(--p-indigo)/0.45)]";
const CARD_TITLE = "font-mono text-xs tracking-widest uppercase font-semibold text-gray-600 dark:text-gray-300";
const ICON_TILE =
  "grid shrink-0 place-items-center w-9 h-9 rounded-xl border border-accent-500/25 bg-accent-500/10 text-accent-600 dark:text-accent-300";
const CHIP =
  "rounded-full border border-accent-500/20 bg-white/50 dark:bg-white/5 px-2.5 py-0.5 font-mono text-[11px] text-gray-600 dark:text-gray-300";

function levelFor(count: number) {
  if (count <= 0) return 0;
  if (count < 3) return 1;
  if (count < 6) return 2;
  if (count < 10) return 3;
  return 4;
}

type Cell = { date: string; count: number } | null;

function toWeeks(days: ContributionDay[]): Cell[][] {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date)).slice(-371);
  const weeks: Cell[][] = [];
  let week: Cell[] = [];
  for (const day of sorted) {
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

function monthLabel(week: Cell[], index: number): string | null {
  const first = week.find((c) => c);
  if (!first) return null;
  const d = new Date(`${first.date}T00:00:00Z`);
  const limit = index === 0 ? 21 : 7;
  return d.getUTCDate() <= limit ? MONTHS[d.getUTCMonth()] : null;
}

function timeAgo(iso: string, now: Date): string {
  const minutes = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 60000));
  if (minutes < 60) return `${Math.max(1, minutes)}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.round(days / 7);
  if (weeks < 5) return `${weeks}w ago`;
  return `${Math.round(days / 30)}mo ago`;
}

function formatDay(date: string) {
  const d = new Date(`${date}T00:00:00Z`);
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

function Donut({ languages }: { languages: LanguageShare[] }) {
  const radius = 15.9155;
  const gap = languages.length > 1 ? 1.2 : 0;
  let offset = 0;
  return (
    <svg viewBox="0 0 42 42" className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 -rotate-90" aria-hidden>
      <circle cx="21" cy="21" r={radius} fill="none" strokeWidth="6" className="stroke-accent-500/10" />
      {languages.map((lang) => {
        const length = Math.max(0, lang.percent - gap);
        const segment = (
          <circle
            key={lang.name}
            cx="21"
            cy="21"
            r={radius}
            fill="none"
            strokeWidth="6"
            strokeDasharray={`${length} ${100 - length}`}
            strokeDashoffset={-offset}
            stroke={languageColor(lang.name)}
          />
        );
        offset += lang.percent;
        return segment;
      })}
    </svg>
  );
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
  const mobileStart = Math.max(0, weeks.length - 22);
  const topLanguage = languages.find((l) => l.name !== "Other");
  const lastMonth = contributions.slice(-30).reduce((sum, d) => sum + d.contributionCount, 0);
  const isActive = contributionsAreLive && lastMonth > 0;
  const repoCount = user?.public_repos ?? stats.totalRepos;

  const kpis = [
    {
      value: contributionsAreLive ? contributionStats.totalContributions.toLocaleString("en-US") : "—",
      label: "Contributions",
      sub: "Last 12 months",
      icon: GoGitCommit,
    },
    {
      value: repoCount ? String(repoCount) : "—",
      label: "Public repos",
      sub: "Open source",
      icon: GoRepo,
    },
    {
      value: contributionsAreLive ? `${contributionStats.longestStreak} d` : "—",
      label: "Longest streak",
      sub: contributionsAreLive
        ? `Current streak: ${contributionStats.currentStreak} day${contributionStats.currentStreak === 1 ? "" : "s"}`
        : "Streak unavailable",
      icon: GoFlame,
    },
    {
      value: topLanguage ? LANGUAGE_SHORT[topLanguage.name] || topLanguage.name : "—",
      label: "Top language",
      sub: topLanguage?.name || "Unavailable",
      icon: GoCode,
    },
  ];

  return (
    <section
      id="github-activity"
      aria-labelledby="github-activity-title"
      className="w-full px-4 py-10 md:py-12 lg:py-5 lg:min-h-[calc(100svh-4.5rem)] lg:flex lg:flex-col lg:justify-center"
    >
      <div className="container mx-auto max-w-6xl md:px-10 w-full">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-mono text-accent-600 dark:text-accent-400 text-xs sm:text-sm tracking-widest uppercase mb-1.5">
              Activity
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
            className={cn(CARD, "inline-flex items-center gap-3 rounded-full pl-3 pr-5 py-2 hover:-translate-y-0.5 transition-transform")}
          >
            <FaGithub className="w-7 h-7 text-gray-900 dark:text-white" aria-hidden />
            <span className="flex flex-col leading-tight">
              <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">@{username}</span>
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-gray-600 dark:text-gray-400">
                <span className={cn("w-1.5 h-1.5 rounded-full", isActive ? "bg-accent2-500" : "bg-gray-400")} aria-hidden />
                {isActive ? "Active contributor" : "View profile"}
              </span>
            </span>
          </a>
        </div>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-3 md:mb-4">
          {kpis.map((kpi) => (
            <div key={kpi.label} className={cn(CARD, "px-4 py-3 md:px-5 md:py-4")}>
              <div className="flex items-start gap-2">
                <dd className="flex-1 font-mono font-bold text-2xl md:text-3xl leading-tight">
                  <span className="text-gradient">{kpi.value}</span>
                </dd>
                <span className={ICON_TILE} aria-hidden>
                  <kpi.icon className="w-4 h-4" />
                </span>
              </div>
              <dt className="mt-1 font-mono text-[11px] md:text-xs tracking-widest uppercase font-semibold text-gray-700 dark:text-gray-300">
                {kpi.label}
              </dt>
              <dd className="font-mono text-[11px] md:text-xs text-gray-600 dark:text-gray-400 mt-0.5 sm:truncate">{kpi.sub}</dd>
            </div>
          ))}
        </dl>

        <div className={cn(CARD, "px-4 py-4 md:px-6 md:py-5 mb-3 md:mb-4")}>
          <h3 className={cn(CARD_TITLE, "mb-3")}>Contribution calendar</h3>
          <div className="flex gap-2">
            <div className="hidden sm:flex flex-col gap-[3px] pt-5 font-mono text-[10px] text-gray-500 dark:text-gray-400" aria-hidden>
              {WEEKDAYS.map((day) => (
                <span key={day} className="flex-1 flex items-center leading-none">
                  {day}
                </span>
              ))}
            </div>
            <div
              className="flex-1 flex gap-[3px] pt-5"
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
                          cell && contributionsAreLive
                            ? `${cell.count} contribution${cell.count === 1 ? "" : "s"} on ${formatDay(cell.date)}`
                            : undefined
                        }
                        className={cn(
                          "aspect-square w-full rounded-[3px]",
                          cell && LEVEL_CLASSES[contributionsAreLive ? levelFor(cell.count) : 0],
                        )}
                      />
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-gray-600 dark:text-gray-400">
            <div className="flex items-center gap-1.5" aria-hidden>
              <span className="mr-1">Less</span>
              {LEVEL_CLASSES.map((cls) => (
                <span key={cls} className={cn("w-3 h-3 rounded-[3px]", cls)} />
              ))}
              <span className="ml-1">More</span>
            </div>
            <span className={CHIP}>
              {contributionsAreLive ? "Live data · Refreshed hourly" : "GitHub data unavailable right now"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
          <div className={cn(CARD, "hidden md:block px-4 py-4 md:px-5")}>
            <h3 className={cn(CARD_TITLE, "mb-3")}>Top languages</h3>
            {languages.length ? (
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-3 md:gap-4">
                <Donut languages={languages} />
                <div className="w-full sm:flex-1 min-w-0">
                  <ul className="grid grid-cols-2 gap-x-5 gap-y-2.5 mb-3">
                    {languages.map((lang) => (
                      <li key={lang.name} className="flex items-center justify-between gap-1.5 min-w-0">
                        <span className="inline-flex items-center gap-1.5 min-w-0 font-mono text-[13px] text-gray-800 dark:text-gray-100">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: languageColor(lang.name) }}
                            aria-hidden
                          />
                          <span>{lang.name}</span>
                        </span>
                        <span className="font-mono text-xs tabular-nums text-gray-600 dark:text-gray-400 shrink-0">
                          {Math.round(lang.percent)}%
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex h-2 gap-[3px] overflow-hidden rounded-full" aria-hidden>
                    {languages.map((lang) => (
                      <span
                        key={lang.name}
                        className="h-full"
                        style={{ width: `${lang.percent}%`, backgroundColor: languageColor(lang.name) }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="font-mono text-sm text-gray-600 dark:text-gray-400">Language data unavailable right now.</p>
            )}
          </div>

          <div className={cn(CARD, "hidden md:block px-4 py-4 md:px-5")}>
            <h3 className={cn(CARD_TITLE, "mb-3")}>Recent activity</h3>
            {recentActivity.length ? (
              <ul className="space-y-2.5 font-mono text-sm">
                {recentActivity.map((item, index) => {
                  const style = ACTIVITY_STYLE[item.kind];
                  return (
                    <li key={`${item.kind}-${item.repo}`} className="relative flex items-center gap-2.5">
                      {index < recentActivity.length - 1 && (
                        <span
                          className="absolute left-2 top-[calc(50%+10px)] h-[calc(100%-10px)] w-px -translate-x-1/2 bg-accent-500/30 dark:bg-white/20"
                          aria-hidden
                        />
                      )}
                      <style.icon className={cn("relative w-4 h-4 shrink-0", style.tone.icon)} aria-hidden />
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-w-0 flex items-center gap-1.5 text-gray-700 dark:text-gray-300 group"
                      >
                        <span className={cn("shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-medium", style.tone.badge)}>
                          {item.label}
                        </span>
                        {item.preposition && <span className="shrink-0">{item.preposition}</span>}
                        <strong className="truncate font-semibold text-gray-900 dark:text-white group-hover:text-accent-600 dark:group-hover:text-accent-300">
                          {item.repo}
                        </strong>
                      </a>
                      <time dateTime={item.createdAt} className={cn(CHIP, "shrink-0")}>
                        {timeAgo(item.createdAt, now)}
                      </time>
                    </li>
                  );
                })}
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
      <NextSectionArrow className="mt-6" />
    </section>
  );
}
