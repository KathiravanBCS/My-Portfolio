"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ProjectGridCard } from "@/components/work/ProjectGridCard";
import { cn } from "@/lib/utils";
import { CARD, HEADER_ROW } from "@/components/home/sectionStyles";

type ProjectCategory = "all" | "ai" | "others";

interface Project {
  slug: string;
  metadata: {
    title: string;
    publishedAt: string;
    summary: string;
    images: string[];
    team?: Array<{ avatar: string }>;
    link?: string;
    liveUrl?: string;
    githubUrl?: string;
  };
  content: string;
}

interface FeaturedProjectsClientProps {
  projects: Project[];
  /** Eyebrow + heading, shown left of the filter tabs. */
  header?: ReactNode;
}

const FILTERS: { id: ProjectCategory; label: string; mark: string }[] = [
  { id: "all", label: "All", mark: "✦" },
  { id: "ai", label: "AI", mark: "◉" },
  { id: "others", label: "Others", mark: "⊗" },
];

export function FeaturedProjectsClient({ projects, header }: FeaturedProjectsClientProps) {
  const [activeFilter, setActiveFilter] = useState<ProjectCategory>("all");

  const projectCategories: Record<string, ProjectCategory[]> = {
    "VazhiIQ — AI Career Guidance Platform": ["ai"],
    "E-Commerce Platform": ["others"],
    "Excel Report Generator": ["others"],
    "Movie Database Application": ["others"],
    "Production Invoicing System": ["others"],
    "Travel Buddy — Mobile App UI Design": ["others"],
  };

  const filteredProjects =
    activeFilter === "all"
      ? projects.slice(0, 2)
      : projects.filter((project) => {
          const categories = projectCategories[project.metadata.title] || [];
          return categories.includes(activeFilter);
        });

  return (
    <>
      <div className={HEADER_ROW}>
        {header}
        <div className="flex flex-wrap items-center gap-3">
          {/* Filter tabs: one glass pill, like the GitHub profile pill */}
          <div role="group" aria-label="Filter projects" className={cn(CARD, "inline-flex items-center gap-1 rounded-full p-1")}>
            {FILTERS.map((filter) => {
              const active = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveFilter(filter.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs sm:text-sm font-medium transition-colors",
                    active
                      ? "bg-teal-gradient text-white shadow-sm"
                      : "text-gray-700 dark:text-gray-300 hover:text-accent-600 dark:hover:text-accent-300",
                  )}
                >
                  <span aria-hidden>{filter.mark}</span>
                  {filter.label}
                </button>
              );
            })}
          </div>
          <Link
            href="/work"
            className={cn(CARD, "inline-flex items-center gap-2 rounded-full px-4 py-2 font-mono text-xs sm:text-sm font-medium text-gray-900 dark:text-white hover:-translate-y-0.5 transition-transform")}
          >
            View All Projects
            <span className="text-accent-600 dark:text-accent-400" aria-hidden>→</span>
          </Link>
        </div>
      </div>

      {/* Projects Grid */}
      <motion.div
        key={activeFilter}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={cn(
          "grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4",
          filteredProjects.length > 2 && "lg:grid-cols-3",
        )}
      >
        {filteredProjects.map((post, index) => (
          <ProjectGridCard
            key={post.slug}
            href={`/work/${post.slug}`}
            images={post.metadata.images}
            title={post.metadata.title}
            description={post.metadata.summary}
            content={post.content}
            liveUrl={post.metadata.liveUrl}
            githubUrl={post.metadata.githubUrl}
            index={index}
            compact
          />
        ))}
      </motion.div>
    </>
  );
}

/* Old layout (centred filter buttons, big cards, separate "View All" button), kept for reference:
  return (
    <>
      {/* Filter Buttons * /}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex gap-3"
      >
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-sm font-medium transition-all ${
            activeFilter === "all"
              ? "border-accent dark:border-accent bg-accent-50 dark:bg-accent-950/40 text-accent-600 dark:text-accent-400"
              : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-400 hover:border-accent-300 dark:hover:border-accent-800/60"
          }`}
        >
          <span>✦</span>
          All
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("ai")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-sm font-medium transition-all ${
            activeFilter === "ai"
              ? "border-accent dark:border-accent bg-accent-50 dark:bg-accent-950/40 text-accent-600 dark:text-accent-400"
              : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-400 hover:border-accent-300 dark:hover:border-accent-800/60"
          }`}
        >
          <span>◉</span>
          AI
        </button>
        <button
          type="button"
          onClick={() => setActiveFilter("others")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-sm font-medium transition-all ${
            activeFilter === "others"
              ? "border-accent dark:border-accent bg-accent-50 dark:bg-accent-950/40 text-accent-600 dark:text-accent-400"
              : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-400 hover:border-accent-300 dark:hover:border-accent-800/60"
          }`}
        >
          <span className="text-accent-600 dark:text-accent-400">⊗</span>
          Others
        </button>
      </motion.div>

      {/* Projects Grid * /}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.3 }}
        className="w-full max-w-5xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((post, index) => (
            <ProjectGridCard
              key={post.slug}
              href={`/work/${post.slug}`}
              images={post.metadata.images}
              title={post.metadata.title}
              description={post.metadata.summary}
              content={post.content}
              liveUrl={post.metadata.liveUrl}
              githubUrl={post.metadata.githubUrl}
              index={index}
            />
          ))}
        </div>
      </motion.div>

      {/* View All Button * /}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.5 }}
      >
        <Link
          href="/work"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-accent-300 dark:border-accent-800/60 text-gray-900 dark:text-white font-mono text-sm font-medium hover:bg-accent-50 dark:hover:bg-accent-950/30 transition-colors"
        >
          View All Projects
          <span className="text-accent-600 dark:text-accent-400">→</span>
        </Link>
      </motion.div>
    </>
  );
*/
