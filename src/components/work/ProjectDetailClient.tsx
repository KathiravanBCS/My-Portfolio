'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { FiArrowLeft, FiArrowRight, FiExternalLink, FiCheckCircle } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa6';
import { HiOutlineCalendarDays } from 'react-icons/hi2';
import { FiFileText } from 'react-icons/fi';
import { LuLayers } from 'react-icons/lu';
import { useMemo } from 'react';
import { ShareButton } from '@/components/ShareButton';
import { baseURL, work } from '@/config';

interface TeamMember {
  name: string;
  role: string;
  avatar: string;
  linkedIn?: string;
}

interface PostMetadata {
  title: string;
  summary: string;
  publishedAt: string;
  color?: string;
  images?: string[];
  liveUrl?: string;
  githubUrl?: string;
  video?: string;
  videoPoster?: string;
  videoCaptions?: string;
  challenges?: string[];
  team?: TeamMember[];
  tagline?: string;
  pill?: string;
  chips?: string[];
  highlights?: { title: string; text: string }[];
  facts?: string[];
}

interface Post {
  slug: string;
  content: string;
  metadata: PostMetadata;
}

interface ProjectDetailClientProps {
  post: Post;
  prevPost?: { slug: string; title: string } | null;
  nextPost?: { slug: string; title: string } | null;
}

const extractTechnologies = (content: string): string[] => {
  const sectionMatch = content.match(/##\s+Technology(?:\s+Stack)?(?:\s+Used)?\s*\n([\s\S]*?)(?=\n##\s|\n##$|$)/i);
  if (!sectionMatch) return [];

  const section = sectionMatch[1];
  const techs = new Set<string>();

  // Match "Label → Value" lines inside code blocks
  const arrowLines = section.matchAll(/^\s*([A-Za-z][A-Za-z.\s/]+?)\s*→\s*(.+)$/gm);
  for (const [, , value] of arrowLines) {
    // Take the first token before any spaces/parens as the tech name
    const name = value.trim().split(/[\s(,+]/)[0];
    if (name && name.length > 1) techs.add(name);
  }

  // Also pick up ### subsection headings (Frontend, Backend, etc.)
  const subHeadings = section.matchAll(/^###\s+(.+)$/gm);
  for (const [, heading] of subHeadings) {
    if (!["frontend", "backend", "devops", "infrastructure", "machine learning"].includes(heading.toLowerCase())) {
      techs.add(heading.trim());
    }
  }

  return Array.from(techs).slice(0, 12);
};

const extractChallenges = (frontmatterChallenges: string[] | undefined, content: string): string[] => {
  if (frontmatterChallenges && frontmatterChallenges.length > 0) {
    return frontmatterChallenges;
  }

  const challengesMatch = content.match(/##\s+Challenges(?:\s+&\s+Solutions)?\s*([\s\S]*?)(?=##|$)/i);
  if (!challengesMatch) return [];

  const challengeSection = challengesMatch[1];
  const lines = challengeSection.split('\n').filter((line) => line.trim().startsWith('-') || line.trim().startsWith('*'));
  return lines.slice(0, 4).map((line) => line.replace(/^[-*]\s*/, '').trim()).filter(Boolean);
};

const stripMd = (text: string): string =>
  text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim();

// Fallback for projects without `highlights` in the frontmatter: one card per "### " under "## Key Features".
const extractHighlights = (content: string): { title: string; text: string }[] => {
  const sec = content.match(/##\s+Key Features\s*\n([\s\S]*?)(?=\n##\s|$)/i);
  if (!sec) return [];
  const out: { title: string; text: string }[] = [];
  for (const block of sec[1].split(/^###\s+/m).slice(1)) {
    const [title, ...rest] = block.split('\n');
    const line = rest.map((l) => l.replace(/^\s*[-*]\s*/, '').trim()).find((l) => l && !l.startsWith('```'));
    if (title.trim() && line) out.push({ title: title.trim(), text: stripMd(line) });
  }
  return out.slice(0, 4);
};

const glassCard =
  'rounded-2xl border border-accent-200/70 bg-white/75 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04]';

export default function ProjectDetailClient({
  post,
  prevPost,
  nextPost,
}: ProjectDetailClientProps) {
  const m = post.metadata;
  const technologies = useMemo(() => extractTechnologies(post.content), [post.content]);
  const challenges = useMemo(() => extractChallenges(m.challenges, post.content), [m.challenges, post.content]);
  const highlights = useMemo(
    () => (m.highlights && m.highlights.length > 0 ? m.highlights : extractHighlights(post.content)),
    [m.highlights, post.content],
  );

  // Title / subtitle: use `tagline` when given, otherwise split "Name: Subtitle" from the title.
  const colon = m.title.indexOf(': ');
  const mainTitle = colon > 0 ? m.title.slice(0, colon) : m.title;
  const subtitle = m.tagline || (colon > 0 ? m.title.slice(colon + 2) : '');
  const pill = m.pill || m.publishedAt.split('-')[0];
  const accentColor = m.color || 'from-accent-600 to-accent-400';
  const host = (() => {
    try {
      return m.liveUrl ? new URL(m.liveUrl).hostname : 'localhost:3000';
    } catch {
      return 'localhost:3000';
    }
  })();
  const publishDate = new Date(m.publishedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const btn =
    'inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-semibold whitespace-nowrap transition-all hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600';
  const navBtn =
    'flex h-10 w-10 items-center justify-center rounded-lg border border-accent-200 bg-white/80 text-gray-700 transition-colors hover:bg-white hover:text-gray-900 dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white';

  return (
    <div className="relative min-h-screen overflow-x-hidden pb-20 lg:overflow-x-visible">
      <div className="mx-auto w-full px-0 pt-10 md:pt-14 lg:relative lg:left-1/2 lg:w-[min(72rem,calc(100vw-3rem))] lg:-translate-x-1/2">
        {/* Top row: back link left, Share + prev/next right */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 flex items-center justify-between gap-3 md:mb-8"
        >
          <Link
            href="/work"
            className="group flex items-center gap-2 rounded-lg py-2 pr-3 text-sm font-medium text-gray-700 transition-colors hover:text-gray-900 dark:text-gray-300 dark:hover:text-white"
          >
            <FiArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            All Projects
          </Link>

          <div className="flex items-center gap-2">
            <ShareButton title={m.title} url={`${baseURL}${work.path}/${post.slug}`} />
            {prevPost && (
              <Link href={`/work/${prevPost.slug}`} className={navBtn} title={`Previous: ${prevPost.title}`} aria-label={`Previous project: ${prevPost.title}`}>
                <FiArrowLeft className="h-4 w-4" />
              </Link>
            )}
            {nextPost && (
              <Link href={`/work/${nextPost.slug}`} className={navBtn} title={`Next: ${nextPost.title}`} aria-label={`Next project: ${nextPost.title}`}>
                <FiArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </motion.div>

        {/* Hero */}
        <div className="mb-12 grid items-start gap-8 lg:mb-16 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-accent-200 bg-white/70 px-3 py-1 text-xs font-medium text-accent-700 dark:border-accent-500/30 dark:bg-accent-500/10 dark:text-accent-300">
              <HiOutlineCalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              {pill}
            </span>

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white md:text-4xl lg:text-[2.6rem]">
              {mainTitle}
            </h1>
            {subtitle && (
              <p className="text-gradient mt-1 text-lg font-semibold leading-snug md:text-xl lg:text-2xl">{subtitle}</p>
            )}

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-gray-700 dark:text-gray-300 md:text-base">
              {m.summary}
            </p>

            {m.chips && m.chips.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2" aria-label="Highlights">
                {m.chips.map((chip) => (
                  <li
                    key={chip}
                    className="rounded-full border border-accent-200 bg-white/70 px-3 py-1 text-xs font-medium text-gray-800 dark:border-white/15 dark:bg-white/5 dark:text-gray-200"
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 flex flex-wrap gap-2.5">
              {m.liveUrl && (
                <a
                  href={m.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btn} bg-accent-600 text-white shadow-md hover:bg-accent-700`}
                >
                  Live Demo
                  <FiExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {m.githubUrl && (
                <a
                  href={m.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${btn} bg-gray-900 text-white shadow-md hover:bg-gray-800 dark:bg-gray-800 dark:hover:bg-gray-700`}
                >
                  <FaGithub className="h-4 w-4" aria-hidden="true" />
                  Source Code
                </a>
              )}
              <Link
                href={`/work/${post.slug}/details`}
                className={`${btn} border border-gray-300 bg-white/70 text-gray-900 hover:bg-white dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:bg-white/10`}
              >
                <FiFileText className="h-4 w-4" aria-hidden="true" />
                View Full Document
              </Link>
            </div>
          </motion.div>

          {/* Video / image in a browser frame */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
          >
            <div className="overflow-hidden rounded-2xl border border-accent-200/80 bg-white p-2 shadow-xl shadow-accent-600/10 dark:border-white/10 dark:bg-gray-900">
              <div className="flex h-8 items-center gap-2 px-2">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
                </div>
                <span className="truncate font-mono text-xs text-gray-600 dark:text-gray-400">{host}</span>
              </div>
              <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-black">
                {m.video ? (
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    poster={m.videoPoster || m.images?.[0]}
                    aria-label={m.title}
                    className="absolute inset-0 h-full w-full bg-black object-contain"
                  >
                    <source src={m.video} type="video/mp4" />
                    {m.videoCaptions && <track kind="captions" src={m.videoCaptions} srcLang="en" label="English" default />}
                  </video>
                ) : m.images && m.images.length > 0 ? (
                  <Image
                    src={m.images[0]}
                    alt={`${m.title} - ${m.summary}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 100vw, 560px"
                    priority
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400">
                    No image available
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Overview + Tech stack */}
        <div className="grid gap-8 lg:grid-cols-[1fr_21rem] lg:gap-10">
          <div className="min-w-0 space-y-12">
            <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
              <h2 className="mb-5 flex items-center gap-3 text-xl font-semibold text-gray-900 dark:text-white">
                <span className={`h-7 w-1.5 rounded-full bg-gradient-to-b ${accentColor}`} aria-hidden="true" />
                Project Overview
              </h2>
              {highlights.length > 0 ? (
                <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
                  {highlights.map((h) => (
                    <div key={h.title} className={`${glassCard} p-4`}>
                      <h3 className="text-sm font-semibold leading-snug text-gray-900 dark:text-white">{h.title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-gray-700 dark:text-gray-300">{h.text}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-base leading-relaxed text-gray-700 dark:text-gray-300">{m.summary}</p>
              )}
            </motion.section>

            {challenges.length > 0 && (
              <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <h2 className="mb-5 flex items-center gap-3 text-xl font-semibold text-gray-900 dark:text-white">
                  <span className={`h-7 w-1.5 rounded-full bg-gradient-to-b ${accentColor}`} aria-hidden="true" />
                  Technical Challenges
                </h2>
                <div className="grid gap-3 md:grid-cols-2">
                  {challenges.map((challenge, index) => (
                    <div key={`challenge-${challenge.substring(0, 10)}-${index}`} className={`${glassCard} flex gap-3 p-4`}>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-600 font-mono text-sm text-white">
                        {index + 1}
                      </span>
                      <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">{challenge}</p>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}

            {m.team && m.team.length > 0 && (
              <motion.section initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                <h2 className="mb-5 flex items-center gap-3 text-xl font-semibold text-gray-900 dark:text-white">
                  <span className={`h-7 w-1.5 rounded-full bg-gradient-to-b ${accentColor}`} aria-hidden="true" />
                  Team
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {m.team.map((member) => (
                    <div key={member.name} className={`${glassCard} flex items-center gap-4 p-4`}>
                      <Image src={member.avatar} alt={member.name} width={48} height={48} className="shrink-0 rounded-full border border-gray-200 dark:border-gray-700" />
                      <div className="min-w-0">
                        {member.linkedIn ? (
                          <a href={member.linkedIn} target="_blank" rel="noopener noreferrer" className="block text-sm font-semibold text-gray-900 transition-colors hover:text-accent-700 dark:text-white dark:hover:text-accent-300">
                            {member.name}
                          </a>
                        ) : (
                          <p className="text-sm font-semibold text-gray-900 dark:text-white">{member.name}</p>
                        )}
                        <p className="mt-0.5 text-xs text-gray-700 dark:text-gray-400">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </div>

          {/* Sidebar */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-4 lg:sticky lg:top-28 lg:self-start"
          >
            {technologies.length > 0 && (
              <div className={`${glassCard} p-5`}>
                <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white">
                  <LuLayers className="h-5 w-5 text-accent-600 dark:text-accent-400" aria-hidden="true" />
                  Tech Stack
                </h3>
                <ul className="flex flex-wrap gap-2">
                  {technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-lg border border-accent-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-gray-800 dark:border-white/10 dark:bg-white/5 dark:text-gray-200"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
                {m.facts && m.facts.length > 0 && (
                  <p className="mt-4 border-t border-accent-200/70 pt-3 text-xs leading-relaxed text-gray-700 dark:border-white/10 dark:text-gray-400">
                    {m.facts.join(' • ')}
                  </p>
                )}
              </div>
            )}

            <div className={`${glassCard} p-5`}>
              <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-white">
                <FiCheckCircle className="h-5 w-5 text-green-700 dark:text-green-400" aria-hidden="true" />
                Status
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-gray-700 dark:text-gray-400">Current</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">Completed &amp; Live</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-gray-700 dark:text-gray-400">Published</dt>
                  <dd className="font-medium text-gray-900 dark:text-white">{publishDate}</dd>
                </div>
              </dl>
            </div>
          </motion.aside>
        </div>

        {/* Next Project */}
        {nextPost && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16 border-t border-accent-200/70 pt-10 dark:border-white/10"
          >
            <Link
              href={`/work/${nextPost.slug}`}
              className={`${glassCard} group flex items-center justify-between gap-4 p-5 transition-colors hover:bg-white dark:hover:bg-white/[0.08] md:p-6`}
            >
              <div className="min-w-0">
                <p className="text-xs font-medium uppercase tracking-wide text-gray-700 dark:text-gray-400">Next Project</p>
                <h3 className="mt-1 text-lg font-semibold text-gray-900 transition-colors group-hover:text-accent-700 dark:text-white dark:group-hover:text-accent-300 md:text-xl">
                  {nextPost.title}
                </h3>
              </div>
              <FiArrowRight className="h-5 w-5 shrink-0 text-gray-700 transition-transform group-hover:translate-x-1 dark:text-gray-300" aria-hidden="true" />
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
