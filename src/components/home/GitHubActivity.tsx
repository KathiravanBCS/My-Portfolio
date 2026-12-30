import type { IconType } from "react-icons";
import { FaGithub } from "react-icons/fa";
import {
  GoCode,
  GoCodeReview,
  GoFlame,
  GoGitBranch,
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

const LANGUAGE_PALETTE = [
  { dot: "bg-accent-600 dark:bg-accent-500", stroke: "stroke-accent-600 dark:stroke-accent-500" },
  { dot: "bg-accent2-500", stroke: "stroke-accent2-500" },
  { dot: "bg-accent2-300", stroke: "stroke-accent2-300" },
  { dot: "bg-[rgb(var(--p-periwinkle))]", stroke: "stroke-[rgb(var(--p-periwinkle))]" },
  { dot: "bg-[rgb(var(--p-sky))]", stroke: "stroke-[rgb(var(--p-sky))]" },
];

const LEVEL_CLASSES = [
  "bg-accent-500/[0.08] dark:bg-white/[0.06]",
  "bg-accent2-300/60",
  "bg-accent2-300",
  "bg-accent2-500",
  "bg-accent-600 dark:bg-accent-500 dark:shadow-[0_0_8px_rgb(var(--p-violet)/0.7)]",
];

const BADGE_PERIWINKLE =
  "bg-[rgb(var(--p-periwinkle)/0.22)] text-accent-700 dark:text-[rgb(var(--p-periwinkle))] border-[rgb(var(--p-periwinkle)/0.5)]";
const BADGE_LAVENDER = "bg-accent2-300/25 text-accent2-600 dark:text-accent2-300 border-accent2-300/60";
const BADGE_INDIGO = "bg-accent-500/15 text-accent-700 dark:text-accent-300 border-accent-500/40";
const BADGE_VIOLET = "bg-accent2-500/15 text-accent2-600 dark:text-accent2-300 border-accent2-500/40";

const ACTIVITY_STYLE: Record<ActivityKind, { icon: IconType; badge: string }> = {
  push: { icon: GoGitCommit, badge: BADGE_PERIWINKLE },
  "pr-opened": { icon: GoGitPullRequest, badge: BADGE_LAVENDER },
  "pr-merged": { icon: GoGitMerge, badge: BADGE_INDIGO },
  "pr-closed": { icon: GoGitPullRequestClosed, badge: BADGE_VIOLET },
  release: { icon: GoTag, badge: BADGE_INDIGO },
  star: { icon: GoStar, badge: BADGE_LAVENDER },
  fork: { icon: GoRepoForked, badge: BADGE_PERIWINKLE },
  create: { icon: GoRepo, badge: BADGE_INDIGO },
  issue: { icon: GoIssueOpened, badge: BADGE_VIOLET },
  review: { icon: GoCodeReview, badge: BADGE_LAVENDER },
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

function monthlyTotals(days: ContributionDay[]): number[] {
  const totals = new Map<string, number>();
  for (const day of days) {
    const key = day.date.slice(0, 7);
    totals.set(key, (totals.get(key) || 0) + day.contributionCount);
  }
  return [...totals.entries()].sort(([a], [b]) => a.localeCompare(b)).slice(-12).map(([, v]) => v);
}

function sparklinePoints(values: number[], width: number, height: number) {
  const max = Math.max(1, ...values);
  const step = values.length > 1 ? width / (values.length - 1) : width;
  return values.map((v, i) => [i * step, height - 2 - (v / max) * (height - 4)] as const);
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

function Sparkline({ values }: { values: number[] }) {
  const points = sparklinePoints(values, 72, 28);
  if (points.length < 2) return null;
  const last = points[points.length - 1];
  return (
    <svg viewBox="-4 -4 80 36" className="w-16 h-7 overflow-visible" aria-hidden>
      <defs>
        <linearGradient id="gh-spark" x1="0" x2="1">
          <stop offset="0" stopColor="rgb(var(--p-indigo))" />
          <stop offset="1" stopColor="rgb(var(--p-lavender))" />
        </linearGradient>
      </defs>
      <polyline
        points={points.map(([x, y]) => `${x},${y}`).join(" ")}
        fill="none"
        stroke="url(#gh-spark)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r="3.5" className="fill-accent2-300" />
    </svg>
  );
}

function MiniBars({ languages }: { languages: LanguageShare[] }) {
  const max = Math.max(1, ...languages.map((l) => l.percent));
  return (
    <div className="flex items-end gap-1 h-7" aria-hidden>
      {languages.map((lang, i) => (
        <span
          key={lang.name}
          className={cn("w-1.5 rounded-sm", LANGUAGE_PALETTE[i % LANGUAGE_PALETTE.length].dot)}
          style={{ height: `${Math.max(18, (lang.percent / max) * 100)}%` }}
        />
      ))}
    </div>
  );
}

function Donut({ languages }: { languages: LanguageShare[] }) {
  const radius = 15.9155;
  const gap = languages.length > 1 ? 1.2 : 0;
  let offset = 0;
  return (
    <svg viewBox="0 0 42 42" className="w-24 h-24 shrink-0 -rotate-90" aria-hidden>
      <circle cx="21" cy="21" r={radius} fill="none" strokeWidth="6" className="stroke-accent-500/10" />
      {languages.map((lang, i) => {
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
            className={LANGUAGE_PALETTE[i % LANGUAGE_PALETTE.length].stroke}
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
      art: contributionsAreLive ? <Sparkline values={monthlyTotals(contributions)} /> : null,
    },
    {
      value: repoCount ? String(repoCount) : "—",
      label: "Public repos",
      sub: "Open source",
      icon: GoRepo,
      art: <GoGitBranch className="w-7 h-7 text-accent2-300" aria-hidden />,
    },
    {
      value: contributionsAreLive ? `${contributionStats.longestStreak} d` : "—",
      label: "Longest streak",
      sub: contributionsAreLive
        ? `Current streak: ${contributionStats.currentStreak} day${contributionStats.currentStreak === 1 ? "" : "s"}`
        : "Streak unavailable",
      icon: GoFlame,
      art: <GoFlame className="w-7 h-7 text-accent2-500 drop-shadow-[0_0_6px_rgb(var(--p-violet)/0.6)]" aria-hidden />,
    },
    {
      value: topLanguage ? LANGUAGE_SHORT[topLanguage.name] || topLanguage.name : "—",
      label: "Top language",
      sub: topLanguage?.name || "Unavailable",
      icon: GoCode,
      art: languages.length ? <MiniBars languages={languages} /> : null,
    },
  ];

  return (
    <section
      id="github-activity"
      aria-labelledby="github-activity-title"
      className="w-full px-4 py-10 md:py-12 lg:py-5 lg:min-h-[calc(100svh-4.5rem)] lg:flex lg:items-center"
    >
      <div className="container mx-auto max-w-6xl md:px-10 w-full">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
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
                {kpi.art && <span className="hidden sm:flex items-end self-end h-8">{kpi.art}</span>}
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
          <div className={cn(CARD, "px-4 py-4 md:px-5")}>
            <h3 className={cn(CARD_TITLE, "mb-3")}>Top languages</h3>
            {languages.length ? (
              <div className="flex items-center gap-4 md:gap-5">
                <Donut languages={languages} />
                <div className="flex-1 min-w-0">
                  <ul className="flex flex-wrap gap-x-3 gap-y-2 mb-3">
                    {languages.map((lang, i) => (
                      <li key={lang.name} className="flex items-center gap-1.5 font-mono text-xs text-gray-600 dark:text-gray-400">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-accent-500/20 bg-white/50 dark:bg-white/5 px-2 py-0.5 text-sm text-gray-800 dark:text-gray-100">
                          <span className={cn("w-2 h-2 rounded-full", LANGUAGE_PALETTE[i % LANGUAGE_PALETTE.length].dot)} aria-hidden />
                          {lang.name}
                        </span>
                        {Math.round(lang.percent)}%
                      </li>
                    ))}
                  </ul>
                  <div className="flex h-2 gap-[3px] overflow-hidden rounded-full" aria-hidden>
                    {languages.map((lang, i) => (
                      <span
                        key={lang.name}
                        className={cn("h-full", LANGUAGE_PALETTE[i % LANGUAGE_PALETTE.length].dot)}
                        style={{ width: `${lang.percent}%` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <p className="font-mono text-sm text-gray-600 dark:text-gray-400">Language data unavailable right now.</p>
            )}
          </div>

          <div className={cn(CARD, "px-4 py-4 md:px-5")}>
            <h3 className={cn(CARD_TITLE, "mb-3")}>Recent activity</h3>
            {recentActivity.length ? (
              <ul className="space-y-2.5 font-mono text-sm">
                {recentActivity.map((item) => {
                  const style = ACTIVITY_STYLE[item.kind];
                  return (
                    <li key={`${item.kind}-${item.repo}`} className="flex items-center gap-2.5">
                      <style.icon className="w-4 h-4 shrink-0 text-accent2-500 dark:text-accent2-300" aria-hidden />
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-w-0 flex items-center gap-1.5 text-gray-700 dark:text-gray-300 group"
                      >
                        <span className={cn("shrink-0 rounded-md border px-1.5 py-0.5 text-xs font-medium", style.badge)}>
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
    </section>
  );
}
