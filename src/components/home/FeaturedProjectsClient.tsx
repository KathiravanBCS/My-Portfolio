"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ProjectGridCard } from "@/components/work/ProjectGridCard";
import { cn } from "@/lib/utils";

const viewAllClass =
  "inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-accent-600/40 bg-white/80 text-accent-700 shadow-sm shadow-accent-600/10 hover:border-accent-600/70 hover:bg-white dark:bg-transparent dark:shadow-none dark:border-accent-800/60 dark:text-white font-mono text-sm font-medium dark:hover:bg-accent-950/30 transition-colors";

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
}

export function FeaturedProjectsClient({ projects }: FeaturedProjectsClientProps) {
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
      {/* Filter Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="flex w-full max-w-5xl items-center justify-center md:justify-between"
      >
        <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setActiveFilter("all")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-sm font-medium transition-all ${
            activeFilter === "all"
              ? "border-accent dark:border-accent bg-accent-50 dark:bg-accent-950/40 text-accent-600 dark:text-accent-400"
              : "border-accent-600/40 bg-white/80 text-gray-800 shadow-sm shadow-accent-600/10 hover:border-accent-600/70 hover:bg-white dark:bg-transparent dark:shadow-none dark:border-gray-600 dark:text-gray-400 dark:hover:bg-transparent dark:hover:border-accent-800/60"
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
              : "border-accent-600/40 bg-white/80 text-gray-800 shadow-sm shadow-accent-600/10 hover:border-accent-600/70 hover:bg-white dark:bg-transparent dark:shadow-none dark:border-gray-600 dark:text-gray-400 dark:hover:bg-transparent dark:hover:border-accent-800/60"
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
              : "border-accent-600/40 bg-white/80 text-gray-800 shadow-sm shadow-accent-600/10 hover:border-accent-600/70 hover:bg-white dark:bg-transparent dark:shadow-none dark:border-gray-600 dark:text-gray-400 dark:hover:bg-transparent dark:hover:border-accent-800/60"
          }`}
        >
          <span className="text-accent-600 dark:text-accent-400">⊗</span>
          Others
        </button>
        </div>
        <Link href="/work" className={cn(viewAllClass, "hidden md:inline-flex py-2")}>
          View All Projects
          <span className="text-accent-600 dark:text-accent-400">→</span>
        </Link>
      </motion.div>

      {/* Projects Grid */}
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
              compact
            />
          ))}
        </div>
      </motion.div>

      {/* View All Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="md:hidden"
      >
        <Link href="/work" className={viewAllClass}>
          View All Projects
          <span className="text-accent-600 dark:text-accent-400">→</span>
        </Link>
      </motion.div>
    </>
  );
}
