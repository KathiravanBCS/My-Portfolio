"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import {
  FaGithub,
  FaCalendar,
  FaTrophy,
  FaBolt,
  FaExternalLinkAlt,
} from "react-icons/fa";
import { PiSmileySad } from "react-icons/pi";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import "@/styles/calendar-heatmap.css";
import { format, subDays } from "date-fns";
import type { GitHubPageData } from "@/lib/github";

const IMAGE_TIMEOUT_MS = 8000;

export function GitHubStats({ data }: { data: GitHubPageData }) {
  const {
    username: GITHUB_USERNAME,
    user: githubData,
    stats: gitStats,
    contributions,
    contributionStats,
    generatedAt,
  } = data;
  // Use the server's render date so the server HTML and the browser agree.
  const today = new Date(generatedAt);
  const [streakImageError, setStreakImageError] = useState(false);
  const [statsImageError, setStatsImageError] = useState(false);
  const streakLoaded = useRef(false);
  const statsLoaded = useRef(false);
  const sectionRef = useRef<HTMLElement>(null);

  // The stats cards are third-party SVG images that are sometimes slow or
  // down. Give them a few seconds once the section is on screen, then switch
  // to the built-in fallback card. A loaded image is never replaced.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    let streakTimeout: ReturnType<typeof setTimeout> | undefined;
    let statsTimeout: ReturnType<typeof setTimeout> | undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        streakTimeout = setTimeout(() => {
          if (!streakLoaded.current) setStreakImageError(true);
        }, IMAGE_TIMEOUT_MS);
        statsTimeout = setTimeout(() => {
          if (!statsLoaded.current) setStatsImageError(true);
        }, IMAGE_TIMEOUT_MS);
      },
      { rootMargin: "200px" },
    );
    observer.observe(section);

    return () => {
      observer.disconnect();
      clearTimeout(streakTimeout);
      clearTimeout(statsTimeout);
    };
  }, []);

  return (
    <section ref={sectionRef} className="min-h-screen  relative overflow-hidden  py-20 px-4">
      <div className="relative z-10 container mx-auto max-w-6xl md:px-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-7 md:mb-16 flex flex-col items-center gap-3"
        >
          <p className="font-mono text-[#ff4081] text-sm tracking-widest uppercase">
            GitHub Stats
          </p>
          <h2 className="font-mono font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-gray-900 dark:text-white">
            <span className="text-[#ff4081]">Contributions</span>
          </h2>
          <p className="font-mono text-base sm:text-lg text-gray-700 dark:text-gray-400 max-w-2xl">
            My coding activity and contributions.
          </p>
        </motion.div>

        {githubData ? (
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{
              staggerChildren: 0.1,
            }}
            className="space-y-6 md:space-y-12"
          >
            {/* Contribution Heatmap */}
            <motion.div
              whileHover={{ y: -2 }}
              className="glass-effect-with-border rounded-xl md:rounded-3xl p-4 md:p-8 group hover:border-[#fa0f69]/40 transition-all duration-300"
            >
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="mb-6"
              >
                <h3 className="text-xl md:text-3xl justify-center font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-3">
                  <motion.div
                    animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                    className="w-8 h-8 rounded-full bg-gradient-to-r from-[#fa0f69] to-[#ff1b6b] p-2"
                  >
                    <FaCalendar className="w-4 h-4 text-white" />
                  </motion.div>
                  Contribution Activity
                </h3>
                <p className="text-center text-neutral-400">
                  {contributionStats.totalContributions} contributions in the
                  last year
                </p>
              </motion.div>

              {/* Desktop: full year scroll; Mobile: clipped to last 3 months */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                {/* Desktop */}
                <div className="contribution-heatmap hidden sm:block overflow-x-auto">
                  <CalendarHeatmap
                    startDate={subDays(today, 365)}
                    endDate={today}
                    values={contributions.map((day) => ({
                      date: day.date,
                      count: day.contributionCount,
                    }))}
                    classForValue={(value: unknown) => {
                      const v = value as { count: number } | null;
                      if (!v || v.count === 0) return "color-empty";
                      if (v.count < 3) return "color-scale-1";
                      if (v.count < 6) return "color-scale-2";
                      if (v.count < 10) return "color-scale-3";
                      return "color-scale-4";
                    }}
                    showWeekdayLabels={true}
                  />
                </div>
                {/* Mobile: last 90 days only */}
                <div className="contribution-heatmap block sm:hidden overflow-hidden">
                  <CalendarHeatmap
                    startDate={subDays(today, 90)}
                    endDate={today}
                    values={contributions
                      .filter((d) => new Date(d.date) >= subDays(today, 90))
                      .map((day) => ({
                        date: day.date,
                        count: day.contributionCount,
                      }))}
                    classForValue={(value: unknown) => {
                      const v = value as { count: number } | null;
                      if (!v || v.count === 0) return "color-empty";
                      if (v.count < 3) return "color-scale-1";
                      if (v.count < 6) return "color-scale-2";
                      if (v.count < 10) return "color-scale-3";
                      return "color-scale-4";
                    }}
                    showWeekdayLabels={true}
                  />
                </div>
              </motion.div>

              {/* Legend */}
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="flex items-center justify-between mt-4 text-sm text-neutral-400"
              >
                <span>Less</span>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-sm bg-gray-200 dark:bg-[#1e2433] border border-gray-300 dark:border-[#2d3748]" />
                  <div className="w-3 h-3 rounded-sm bg-[#fa0f69]/20" />
                  <div className="w-3 h-3 rounded-sm bg-[#fa0f69]/45" />
                  <div className="w-3 h-3 rounded-sm bg-[#fa0f69]/70" />
                  <div className="w-3 h-3 rounded-sm bg-[#fa0f69]" />
                </div>
                <span>More</span>
              </motion.div>
            </motion.div>

            {/* GitHub Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* GitHub Stats Card */}
              <motion.div
                whileHover={{
                  y: -5,
                  scale: 1.02,
                  transition: {
                    duration: 0.3,
                    ease: "easeOut",
                  },
                }}
                className="group h-full"
              >
                <div className="glass-effect-with-border rounded-xl md:rounded-3xl p-4 md:p-5 group-hover:border-[#fa0f69]/40 transition-all duration-300 relative overflow-hidden h-full flex flex-col justify-between">
                  <motion.div className="absolute inset-0 bg-gradient-to-r from-[#fa0f69]/5 to-[#ff1b6b]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                        className="w-8 h-8 rounded-full bg-gradient-to-r from-[#fa0f69] to-[#ff1b6b] p-2 flex-shrink-0"
                      >
                        <FaTrophy className="w-4 h-4 text-white" />
                      </motion.div>
                      <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-white">
                        GitHub Stats
                      </h3>
                    </div>

                    <div className="w-full flex-1 flex items-center justify-center">
                      {!statsImageError ? (
                        <img
                          src={`https://github-readme-stats.vercel.app/api?username=${GITHUB_USERNAME}&show_icons=true&bg_color=00000000&text_color=ffffff&icon_color=fa0f69&title_color=ff1b6b&border_color=fa0f69&hide_border=true`}
                          className="w-full max-h-[220px] object-contain rounded-xl"
                          loading="lazy"
                          alt="GitHub Stats"
                          onError={() => {
                            setStatsImageError(true);
                          }}
                          onLoad={() => {
                            statsLoaded.current = true;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col justify-center bg-white dark:bg-gradient-to-br dark:from-[#0f172a] dark:to-[#1a1f3a] rounded-2xl p-4 md:p-5 border border-gray-200 dark:border-gray-700/50">
                          <h3 className="text-base md:text-lg font-bold text-[#fa0f69] dark:text-[#ff1b6b] mb-3">
                            {githubData?.name}'s GitHub Stats
                          </h3>
                          <div className="flex flex-row items-center gap-4">
                            {/* Stats List */}
                          <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2">
                                <FaTrophy className="text-[#fa0f69] dark:text-[#ff1b6b] text-base flex-shrink-0" />
                                <div className="flex justify-between items-center flex-1 gap-2">
                                  <span className="text-gray-700 dark:text-gray-400 text-xs md:text-sm font-medium">
                                    Total Stars Earned:
                                  </span>
                                  <span className="text-sm md:text-base font-bold text-gray-900 dark:text-white">
                                    {gitStats.totalStars || 0}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaCalendar className="text-[#fa0f69] dark:text-[#ff1b6b] text-base flex-shrink-0" />
                                <div className="flex justify-between items-center flex-1 gap-2">
                                  <span className="text-gray-700 dark:text-gray-400 text-xs md:text-sm font-medium">
                                    Total Commits:
                                  </span>
                                  <span className="text-sm md:text-base font-bold text-gray-900 dark:text-white">
                                    {(contributionStats.totalContributions / 1000).toFixed(1)}k
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaBolt className="text-[#fa0f69] dark:text-[#ff1b6b] text-base flex-shrink-0" />
                                <div className="flex justify-between items-center flex-1 gap-2">
                                  <span className="text-gray-700 dark:text-gray-400 text-xs md:text-sm font-medium">
                                    Total PRs:
                                  </span>
                                  <span className="text-sm md:text-base font-bold text-gray-900 dark:text-white">
                                    {gitStats.totalPRs || 0}
                                  </span>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <FaGithub className="text-[#fa0f69] dark:text-[#ff1b6b] text-base flex-shrink-0" />
                                <div className="flex justify-between items-center flex-1 gap-2">
                                  <span className="text-gray-700 dark:text-gray-400 text-xs md:text-sm font-medium">
                                    Total Repos:
                                  </span>
                                  <span className="text-sm md:text-base font-bold text-gray-900 dark:text-white">
                                    {gitStats.totalRepos || 0}
                                  </span>
                                </div>
                              </div>
                            </div>
                            {/* Rating Circle — right side */}
                            <div className="flex-shrink-0 flex items-center justify-center">
                              <div className="w-14 h-14 rounded-full border-4 border-[#fa0f69] dark:border-[#ff1b6b] flex items-center justify-center bg-gradient-to-br from-[#fa0f69]/10 dark:from-[#ff1b6b]/10 to-transparent">
                                <div className="text-xl font-bold text-[#fa0f69] dark:text-[#ff1b6b]">A+</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Streak Stats Card */}
              <motion.div
                whileHover={{
                  y: -5,
                  scale: 1.02,
                  transition: {
                    duration: 0.3,
                    ease: "easeOut",
                  },
                }}
                className="group h-full"
              >
                <div className="glass-effect-with-border rounded-xl md:rounded-3xl p-4 md:p-5 group-hover:border-[#fa0f69]/40 transition-all duration-300 relative overflow-hidden h-full flex flex-col justify-between">
                  <motion.div className="absolute inset-0 bg-gradient-to-r from-[#ff1b6b]/5 to-[#ff4081]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative z-10">
                    <div className="flex items-center justify-center gap-3 mb-3">
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                        className="w-8 h-8 rounded-full bg-gradient-to-r from-[#ff1b6b] to-[#ff4081] p-2 flex-shrink-0"
                      >
                        <FaBolt className="w-4 h-4 text-white" />
                      </motion.div>
                      <h3 className="text-base md:text-lg font-bold text-gray-900 dark:text-white">
                        Streak Stats
                      </h3>
                    </div>

                    <div className="w-full flex-1 flex items-center justify-center">
                      {!streakImageError ? (
                        <img
                          src={`https://nirzak-streak-stats.vercel.app/?user=${GITHUB_USERNAME}&theme=dark&hide_border=true&background=00000000&ring=fa0f69&currStreakLabel=ff1b6b&fire=ff4081&currStreakNum=ffffff&sideNums=ffffff&sideLabels=a1a1aa&dates=a1a1aa`}
                          className="w-full max-h-[220px] object-contain rounded-xl"
                          loading="lazy"
                          alt="GitHub Streak Stats"
                          onError={() => {
                            setStreakImageError(true);
                          }}
                          onLoad={() => {
                            streakLoaded.current = true;
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col justify-center bg-white dark:bg-gradient-to-br dark:from-[#0f172a] dark:to-[#1a1f3a] rounded-2xl p-4 md:p-5 border border-gray-200 dark:border-gray-700/50">
                          <div className="flex flex-row items-center justify-between gap-2 h-full py-2">
                            {/* Total Contributions */}
                            <div className="flex flex-col items-center flex-1">
                              <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-1">
                                {(contributionStats.totalContributions / 1000).toFixed(1)}k
                              </div>
                              <p className="text-gray-600 dark:text-gray-400 text-xs font-medium text-center">
                                Total Contributions
                              </p>
                              <p className="text-gray-500 dark:text-gray-500 text-xs text-center">
                                Aug 4, 2020 - Present
                              </p>
                            </div>

                            {/* Divider */}
                            <div className="w-px self-stretch bg-gradient-to-b from-transparent via-[#fa0f69]/30 to-transparent" />

                            {/* Current Streak */}
                            <div className="flex flex-col items-center flex-1">
                              <div className="w-14 h-14 rounded-full border-4 border-[#fa0f69] dark:border-[#ff1b6b] flex items-center justify-center mb-1 bg-gradient-to-br from-[#fa0f69]/10 to-transparent flex-shrink-0">
                                <span className="text-lg md:text-xl font-bold text-gray-900 dark:text-white">
                                  {contributionStats.currentStreak}
                                </span>
                              </div>
                              <p className="text-gray-600 dark:text-gray-400 text-xs font-medium text-center">
                                Current Streak
                              </p>
                              <p className="text-gray-500 dark:text-gray-500 text-xs text-center">
                                {format(today, "M/d/yyyy")}
                              </p>
                            </div>

                            {/* Divider */}
                            <div className="w-px self-stretch bg-gradient-to-b from-transparent via-[#fa0f69]/30 to-transparent" />

                            {/* Longest Streak */}
                            <div className="flex flex-col items-center flex-1">
                              <div className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-1">
                                {contributionStats.longestStreak}
                              </div>
                              <p className="text-gray-600 dark:text-gray-400 text-xs font-medium text-center">
                                Longest Streak
                              </p>
                              <p className="text-gray-500 dark:text-gray-500 text-xs text-center">
                                May 23, 2024 - Jun 22, 2025
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Visit GitHub Profile Button */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center pt-8"
            >
              <motion.a
                href={githubData.html_url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center gap-3 p-4 md:px-8 py-2.5 md:py-4 bg-gradient-to-r from-[#fa0f69] to-[#ff1b6b] text-white font-semibold rounded-full hover:shadow-lg hover:shadow-[#fa0f69]/25 transition-all duration-300"
              >
                <FaGithub className="w-5 h-5" />
                Visit GitHub Profile
                <FaExternalLinkAlt className="w-4 h-4" />
              </motion.a>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <PiSmileySad className="text-6xl text-[#fa0f69] mb-4" />
            <p className="text-neutral-300 text-lg">
              Unable to load GitHub data at this time.
            </p>
            <p className="text-neutral-400 text-sm mt-2">
              Please check your connection and try again later.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}
