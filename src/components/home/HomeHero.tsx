"use client";

import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import { home, person, social } from "@/config";
import { iconLibrary } from "@/config/icons";
import { ProfilePortrait } from "@/components/common/ProfilePortrait";
import { cn } from "@/lib/utils";
import {
  SiReact, SiTypescript, SiNextdotjs, SiNodedotjs, SiNestjs, SiPostgresql,
  SiMysql, SiFirebase, SiAmazon, SiVercel, SiJavascript, SiPrisma,
} from "react-icons/si";
import { HiChevronDown } from "react-icons/hi2";

const techStack = [
  { name: "React.js", Icon: SiReact, color: "#61DAFB" },
  { name: "Next.js", Icon: SiNextdotjs, color: "currentColor" },
  { name: "TypeScript", Icon: SiTypescript, color: "#3178C6" },
  { name: "JavaScript", Icon: SiJavascript, color: "#F7DF1E" },
  { name: "Node.js", Icon: SiNodedotjs, color: "#339933" },
  { name: "NestJS", Icon: SiNestjs, color: "#E0234E" },
  { name: "PostgreSQL", Icon: SiPostgresql, color: "#4169E1" },
  { name: "MySQL", Icon: SiMysql, color: "#00758F" },
  { name: "Firebase", Icon: SiFirebase, color: "#FFCA28" },
  { name: "AWS", Icon: SiAmazon, color: "#FF9900" },
  { name: "Vercel", Icon: SiVercel, color: "currentColor" },
  { name: "Prisma ORM", Icon: SiPrisma, color: "currentColor" },
];

const styles = {
  // old: cn("flex w-full flex-col items-center gap-12", "pb-8 pt-12 sm:pt-20")
  // Now fills one screen on laptops (like the other home sections) and centres its content.
  section: cn(
    "flex w-full flex-col items-center justify-center gap-10 lg:gap-8",
    "pb-8 pt-12 sm:pt-16 lg:py-6 lg:min-h-[calc(100svh-4.5rem)]",
  ),
  layout: cn("grid w-full min-w-0 items-center gap-12", "md:grid-cols-[1.15fr_1fr] md:gap-10"),
  copy: cn("min-w-0 text-left", "motion-safe:animate-slide-up"),
  // old: cn("mb-5 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em]", "text-gray-600 dark:text-gray-400")
  // Same eyebrow as the other home sections (accent colour, widest tracking).
  eyebrow: cn("mb-4 flex items-center gap-3 font-mono text-xs sm:text-sm uppercase tracking-widest", "text-accent-600 dark:text-accent-400"),
  // old: cn("font-mono text-4xl font-bold leading-tight tracking-tight lg:text-5xl", ...)
  title: cn("font-mono text-3xl sm:text-4xl font-bold leading-tight tracking-tight lg:text-5xl", "text-gray-900 dark:text-white"),
  role: cn("mb-5 mt-4 text-xl font-medium", "text-accent-600 dark:text-accent-400"),
  description: cn("max-w-xl text-base leading-relaxed", "text-gray-600 dark:text-gray-400"),
  actions: cn("my-7 flex flex-wrap items-center gap-3"),
  button: cn(
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium",
    "motion-safe:transition-transform motion-safe:hover:-translate-y-0.5",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
  ),
  // old: bg-accent-600 text-white hover:bg-accent-700
  primary: cn("btn-gradient font-semibold"),
  secondary: cn("border border-accent-200 text-gray-900 hover:bg-accent-50", "dark:border-accent-700 dark:text-white dark:hover:bg-accent-950/30"),
  social: cn("text-gray-600 hover:text-accent-600 dark:hover:text-accent-400", "dark:text-gray-400 dark:hover:text-accent-400"),
  portrait: cn("order-first mx-auto w-[calc(100%-24px)] max-w-sm", "md:order-last md:w-full", "motion-safe:animate-fade-in"),
  marquee: cn("flex w-max gap-10 whitespace-nowrap", "motion-safe:animate-marquee motion-reduce:w-full motion-reduce:flex-wrap motion-reduce:justify-center"),
  tech: cn("flex items-center gap-2 font-mono text-sm", "text-gray-600 dark:text-gray-400"),
  down: cn("text-accent-600 dark:text-accent-400 hover:text-accent-700 dark:hover:text-accent-300", "motion-safe:animate-[portrait-float_3s_ease-in-out_infinite]"),
};

export function HomeHero() {
  const reducedMotion = useReducedMotion();
  const ArrowIcon = iconLibrary.arrowUpRight;
  const EmailIcon = iconLibrary.email;
  const socialLinks = social.filter((item) => item.essential);
  const doubled = [...techStack, ...techStack];

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" });
  };

  return (
    <section className={styles.section} aria-labelledby="home-intro-title" data-home-hero>
      <div className={styles.layout}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>
            <span className="h-0.5 w-7 rounded-full bg-palette-gradient" aria-hidden="true" />
            A little about me
          </p>
          <h1 id="home-intro-title" className={styles.title}>
            Hi, I&apos;m<br />
            {/* old: text-accent-600 dark:text-accent-400 */}
            <span className="text-gradient">{person.name}.</span>
          </h1>
          <p className={styles.role}>{person.role}</p>
          <p className={styles.description}>{home.subline}</p>
          <div className={styles.actions}>
            <Link href="/work" className={cn(styles.button, styles.primary)}>
              Explore my work <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection("get-in-touch-section")}
              className={cn(styles.button, styles.secondary)}
            >
              Let&apos;s talk <EmailIcon className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link href="/about" className={cn(styles.button, styles.secondary)}>About me</Link>
          </div>
          <div className="flex items-center gap-5">
            {socialLinks.map(({ name, icon, link }) => {
              const Icon = iconLibrary[icon];
              return (
                <a
                  key={name}
                  href={link}
                  target={link.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  aria-label={name}
                  className={styles.social}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </a>
              );
            })}
          </div>
        </div>
        <div className={styles.portrait}>
          <ProfilePortrait priority />
        </div>
      </div>

      <div className="w-full overflow-hidden" aria-label="Technologies I work with">
        <div className={styles.marquee}>
          {doubled.map((tech, index) => (
            <div
              key={`${tech.name}-${index}`}
              className={cn(styles.tech, index >= techStack.length && "motion-reduce:hidden")}
              aria-hidden={index >= techStack.length || undefined}
            >
              <tech.Icon className="h-5 w-5 shrink-0" style={{ color: tech.color }} aria-hidden="true" />
              <span>{tech.name}</span>
            </div>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToSection("skills-section")}
        className={styles.down}
        aria-label="Scroll to skills section"
      >
        <HiChevronDown className="h-6 w-6" aria-hidden="true" />
      </button>
    </section>
  );
}
