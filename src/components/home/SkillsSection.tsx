import type { CSSProperties } from "react";
import Link from "next/link";
import { CgCode } from "react-icons/cg";
import { cn } from "@/lib/utils";
import { techStack, TECH_COLORS, TECH_COLORS_LIGHT } from "./techStackData";
import { CARD, CONTAINER, EYEBROW, HEADER_ROW, ICON_TILE, PILL, SECTION, SUBTITLE, TITLE } from "./sectionStyles";

// Compact Skills section in the "Coding in public" style. Replaces the old, spread-out
// TechSkills grid (kept, commented out in src/app/page.tsx).

// Shorter labels for the tiles; the full name stays in the tooltip and for screen readers.
const SHORT_NAMES: Record<string, string> = {
  "Material UI (MUI)": "MUI",
  "Mantine UI": "Mantine",
  "Prisma ORM": "Prisma",
  "Microsoft Azure": "Azure",
  "Amazon Web Services (AWS)": "AWS",
  "Visual Studio Code (VS Code)": "VS Code",
};

export function SkillsSection() {
  return (
    <section id="skills-section" aria-labelledby="skills-title" className={SECTION}>
      <div className={CONTAINER}>
        <div className={HEADER_ROW}>
          <div>
            <p className={EYEBROW}>Tech stack</p>
            <h2 id="skills-title" className={TITLE}>
              <span className="text-gradient">Skills</span>
            </h2>
            <p className={SUBTITLE}>The technologies I build with.</p>
          </div>
          <Link href="/skills" className={PILL}>
            <span className={cn(ICON_TILE, "w-8 h-8 rounded-full")} aria-hidden>
              <CgCode className="w-4 h-4" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-mono text-sm font-semibold text-gray-900 dark:text-white">
                {techStack.length}+ technologies
              </span>
              <span className="font-mono text-[11px] text-gray-600 dark:text-gray-400">in my arsenal</span>
            </span>
          </Link>
        </div>

        <div className={cn(CARD, "px-3 py-4 sm:px-5 sm:py-5 md:px-6 md:py-6")}>
          <ul className="mx-auto flex max-w-[880px] flex-wrap justify-center gap-2 sm:gap-3">
            {techStack.map((tech) => {
              const Icon = tech.icon;
              const colors = {
                "--brand": TECH_COLORS_LIGHT[tech.name] || "#666666",
                "--brand-dark": TECH_COLORS[tech.name] || "#ffffff",
              } as CSSProperties;
              return (
                <li
                  key={tech.id}
                  title={tech.name}
                  style={colors}
                  className={cn(
                    "group flex w-[68px] sm:w-[92px] lg:w-[98px] flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 sm:py-3",
                    "border border-accent-500/15 bg-white/40 dark:bg-white/[0.03]",
                    "transition-[transform,border-color,background-color] duration-200",
                    "hover:-translate-y-0.5 hover:border-accent-500/40 hover:bg-white/70 dark:hover:bg-white/[0.07]",
                  )}
                >
                  <Icon
                    aria-hidden
                    className={cn(
                      "w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 transition-colors duration-200",
                      "text-gray-500 dark:text-gray-400",
                      "group-hover:text-[var(--brand)] dark:group-hover:text-[var(--brand-dark)]",
                    )}
                  />
                  <span className="w-full truncate text-center font-mono text-[10px] sm:text-[11px] text-gray-600 dark:text-gray-400">
                    {SHORT_NAMES[tech.name] || tech.name}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
