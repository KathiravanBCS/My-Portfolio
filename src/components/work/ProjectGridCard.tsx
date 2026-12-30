"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaArrowRight, FaGithub } from "react-icons/fa6";
import { FiStar, FiExternalLink } from "react-icons/fi";
import { cn } from "@/lib/utils";

interface ProjectGridCardProps {
  href: string;
  images: string[];
  title: string;
  description: string;
  content: string;
  liveUrl?: string;
  githubUrl?: string;
  index?: number;
  /** Shorter card in the glass style of the home page sections (used on the home page only). */
  compact?: boolean;
}

function extractTechnologies(content: string): string[] {
  const sectionMatch = content.match(
    /##\s+Technology(?:\s+Stack)?(?:\s+Used)?\s*\n([\s\S]*?)(?=\n##\s|\n##$|$)/i
  );
  if (!sectionMatch) return [];

  const section = sectionMatch[1];
  const techs = new Set<string>();

  const arrowLines = section.matchAll(/^\s*([A-Za-z][A-Za-z.\s/]+?)\s*→\s*(.+)$/gm);
  for (const [, , value] of arrowLines) {
    const name = value.trim().split(/[\s(,+]/)[0];
    if (name && name.length > 1) techs.add(name);
  }

  return Array.from(techs).slice(0, 5);
}

export const ProjectGridCard: React.FC<ProjectGridCardProps> = ({
  href,
  images = [],
  title,
  description,
  content,
  liveUrl,
  githubUrl,
  index = 0,
  compact = false,
}) => {
  const technologies = extractTechnologies(content);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{
        duration: 0.5,
        delay: index * 0.1,
      }}
      className="group h-full"
    >
      <div
        className={cn(
          "relative h-full flex flex-col overflow-hidden rounded-2xl transition-all duration-300",
          compact
            ? "gradient-border shadow-sm dark:shadow-[0_8px_30px_-12px_rgb(var(--p-indigo)/0.45)] hover:-translate-y-0.5"
            : "border border-accent-200 dark:border-accent-800/60 bg-white dark:bg-gray-900/70 shadow-lg hover:shadow-2xl",
        )}
      >
        {/* Featured Badge */}
        <div className="absolute top-4 right-4 z-10">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-accent-400/40 to-accent-600/40 backdrop-blur-md border border-accent-400/50 dark:border-accent-500/40 rounded-full text-white text-xs font-semibold shadow-lg hover:shadow-xl hover:from-accent-400/50 hover:to-accent-600/50 transition-all duration-300">
            <FiStar className="w-3.5 h-3.5 fill-yellow-300 text-yellow-300" />
            FEATURED
          </div>
        </div>

        {/* Image Container */}
        {images.length > 0 && (
          <div className={cn("relative w-full overflow-hidden group/image", compact ? "aspect-[16/7]" : "aspect-video")}>
            <Image
              src={images[0]}
              alt={title}
              fill
              priority={index < 2}
              className="object-cover group-hover/image:scale-110 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/0 via-black/0 to-black/60" />
          </div>
        )}

        {/* Content Container */}
        <div className={cn("flex flex-col flex-1", compact ? "p-4 md:p-5" : "p-6 md:p-8")}>
          <h3 className={cn("font-bold text-gray-900 dark:text-white", compact ? "text-lg md:text-xl mb-1.5" : "text-xl md:text-2xl mb-3")}>
            {title}
          </h3>

          <p className={cn("text-gray-600 dark:text-gray-400", compact ? "text-sm mb-3 line-clamp-2" : "text-sm md:text-base mb-5 line-clamp-3")}>
            {description}
          </p>

          {technologies.length > 0 && (
            <div className={cn("flex flex-wrap gap-2", compact ? "mb-3" : "mb-5")}>
              {technologies.map((tech) => (
                <span
                  key={tech}
                  className="px-2.5 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-800/80 text-gray-700 dark:text-gray-300 rounded-full border border-gray-200 dark:border-gray-700/50"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}

          <div className={`flex items-center gap-2 text-xs text-green-700 dark:text-green-400 font-medium mt-auto ${compact ? "mb-3" : "mb-5"}`}>
            <span className="w-2 h-2 bg-green-600 dark:bg-green-400 rounded-full" />
            All Systems Operational
          </div>

          <div className="flex flex-nowrap items-center gap-2">
            {liveUrl && (
              <a
                href={liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg font-semibold text-sm transition-all duration-300 group/live whitespace-nowrap"
              >
                <FiExternalLink className="w-4 h-4 group-hover/live:translate-x-1 transition-transform" />
                <span>Live</span>
              </a>
            )}

            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-900 dark:bg-gray-700 dark:hover:bg-gray-600 text-white rounded-lg font-semibold text-sm transition-all duration-300 group/github whitespace-nowrap"
              >
                <FaGithub className="w-4 h-4 group-hover/github:scale-110 transition-transform" />
                <span>GitHub</span>
              </a>
            )}

            <Link
              href={href}
              className="inline-flex items-center gap-2 px-3 py-2 bg-accent-600 hover:bg-accent-700 text-white rounded-lg font-semibold text-sm transition-all duration-300 group/btn whitespace-nowrap"
            >
              <span>View Details</span>
              <FaArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
