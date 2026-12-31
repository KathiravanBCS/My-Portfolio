import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { FiAlertTriangle, FiArrowRight, FiArrowUpRight, FiCheckCircle, FiCpu, FiLayers, FiZap, FiBox, FiEdit3, FiFilter, FiGrid } from 'react-icons/fi';
import { FaGithub } from 'react-icons/fa6';
import { CustomMDX, getComponents } from '@/components/common/mdx';
import { slugify } from '@/lib/headings';
import { splitSections, splitGroups, parseStackRows, stripVideo, type CaseSection } from '@/lib/caseStudy';
import { SectionRail } from '@/components/work/SectionRail';

// Marketing-style project page: full-width designed sections built from the MDX content.
// (Replaces the case-study document layout; that is kept in CaseStudySections.tsx.)

interface Post {
  slug: string;
  content: string;
  metadata: {
    title: string;
    summary: string;
    publishedAt: string;
    images: string[];
    liveUrl?: string;
    githubUrl?: string;
    video?: string;
    videoPoster?: string;
    videoCaptions?: string;
    tagline?: string;
    pill?: string;
    chips?: string[];
    stats?: { value: string; label: string }[];
    sectionSubtitles?: Record<string, string>;
    team?: { name: string; role: string; avatar: string; linkedIn?: string }[];
  };
}

const glass =
  'rounded-2xl border border-accent-200/70 bg-white/75 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04]';
const pillCls =
  'inline-flex rounded-full border border-accent-200 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-700 dark:border-accent-500/30 dark:bg-accent-500/10 dark:text-accent-300';
const bodyP = { margin: 0, fontSize: '0.95rem', lineHeight: 1.65 } as const;
const h3s = { margin: 0, fontSize: '1.05rem', lineHeight: 1.3 } as const;
const featIcons = [FiFilter, FiEdit3, FiZap, FiGrid, FiLayers, FiBox, FiCpu];

const eyebrowFor = (s: CaseSection): string => {
  if (s.kind === 'pain') return 'The problem';
  if (s.kind === 'challenge') return 'Engineering';
  if (/architect/i.test(s.heading)) return 'Architecture';
  if (/feature/i.test(s.heading)) return 'What it does';
  if (/technology|stack/i.test(s.heading)) return 'Built with';
  if (/overview/i.test(s.heading)) return 'Overview';
  return 'Details';
};

// Markdown inside a card: plain paragraph styling that ignores the global blog rules.
function Md({ source }: { source: string }) {
  const base = getComponents();
  const components = {
    ...base,
    p: ({ children }: { children: ReactNode }) => (
      <p className="text-gray-700 dark:text-gray-300" style={bodyP}>
        {children}
      </p>
    ),
  };
  return <CustomMDX source={source} components={components as typeof base} />;
}

function Header({ section, subtitle }: { section: CaseSection; subtitle?: string }) {
  return (
    <header className="mx-auto mb-10 max-w-3xl text-center">
      <span className={pillCls}>{eyebrowFor(section)}</span>
      <h2
        id={slugify(section.heading)}
        className="scroll-mt-24 font-extrabold tracking-tight text-gray-900 dark:text-white"
        style={{ margin: '0.75rem 0 0', fontSize: 'clamp(1.9rem, 1.2rem + 3vw, 3.25rem)', lineHeight: 1.08 }}
      >
        {section.heading}
      </h2>
      {subtitle && (
        <p className="text-gray-700 dark:text-gray-300" style={{ margin: '0.9rem 0 0', fontSize: '1.05rem', lineHeight: 1.6 }}>
          {subtitle}
        </p>
      )}
    </header>
  );
}

function Band({ children, alt, id }: { children: ReactNode; alt: boolean; id?: string }) {
  return (
    <section
      id={id}
      className={`relative left-1/2 w-screen -translate-x-1/2 py-14 md:py-20 ${
        alt ? 'border-y border-accent-200/50 bg-white/45 dark:border-white/5 dark:bg-white/[0.025]' : ''
      }`}
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">{children}</div>
    </section>
  );
}

export function ProjectLanding({
  post,
  nextPost,
}: {
  post: Post;
  nextPost?: { slug: string; title: string } | null;
}) {
  const m = post.metadata;
  const colon = m.title.indexOf(': ');
  const mainTitle = colon > 0 ? m.title.slice(0, colon) : m.title;
  const subtitle = m.tagline || (colon > 0 ? m.title.slice(colon + 2) : '');
  const sections = splitSections(post.content);
  const subs = m.sectionSubtitles ?? {};
  const host = (() => {
    try {
      return m.liveUrl ? new URL(m.liveUrl).hostname : 'localhost:3000';
    } catch {
      return 'localhost:3000';
    }
  })();

  const featureGroups = splitGroups(sections.find((s) => /key features/i.test(s.heading))?.body ?? '');
  const challengeCount = sections.find((s) => s.kind === 'challenge')?.cards.length ?? 0;
  const stackGroups = splitGroups(sections.find((s) => /technology stack/i.test(s.heading))?.body ?? '');
  const stats =
    m.stats && m.stats.length > 0
      ? m.stats
      : [
          featureGroups.length ? { value: String(featureGroups.length), label: 'feature areas' } : null,
          challengeCount ? { value: String(challengeCount), label: 'engineering challenges solved' } : null,
          stackGroups.length ? { value: String(stackGroups.length), label: 'stack layers' } : null,
        ].filter((x): x is { value: string; label: string } => x !== null);

  const railItems = sections.map((s) => ({ id: slugify(s.heading), label: s.heading.replace(/\s*(&|and).*$/i, '') }));

  return (
    <div className="pb-10">
      {/* full-width bands use w-screen; clip the scrollbar-width overflow at the body, not here */}
      <style>{'body{overflow-x:clip}'}</style>
      <SectionRail items={railItems.slice(0, 8)} />

      {/* Hero */}
      <section className="pt-8 text-center md:pt-14">
        <Link href={`/work/${post.slug}`} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white">
          ← Back to project summary
        </Link>
        <div>
          <span className={pillCls}>{m.pill || m.publishedAt.split('-')[0]}</span>
        </div>
        <h1
          className="mx-auto mt-5 max-w-4xl font-extrabold tracking-tighter text-gray-900 dark:text-white"
          style={{ fontSize: 'clamp(2.5rem, 1.4rem + 5.5vw, 5.25rem)', lineHeight: 1.02, margin: '1.25rem auto 0' }}
        >
          {mainTitle}
          {subtitle && <span className="text-gradient mt-2 block tracking-tight" style={{ fontSize: '0.5em', lineHeight: 1.15 }}>{subtitle}</span>}
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-gray-700 dark:text-gray-300 md:text-lg">{m.summary}</p>

        {m.chips && m.chips.length > 0 && (
          <ul className="mx-auto mt-5 flex max-w-2xl list-none flex-wrap justify-center gap-2 p-0" style={{ listStyle: 'none', padding: 0 }}>
            {m.chips.map((c) => (
              <li key={c} className="rounded-full border border-accent-200 bg-white/70 px-3 py-1 text-xs font-medium text-gray-800 dark:border-white/15 dark:bg-white/5 dark:text-gray-200">
                {c}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {m.liveUrl && (
            <a href={m.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-accent-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-accent-600/30 transition hover:-translate-y-0.5 hover:bg-accent-700">
              Live demo <FiArrowUpRight aria-hidden="true" />
            </a>
          )}
          {m.githubUrl && (
            <a href={m.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-gray-800 dark:bg-gray-800">
              <FaGithub aria-hidden="true" /> Source code
            </a>
          )}
          <a href={`#${railItems[1]?.id ?? railItems[0]?.id}`} className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white/60 px-6 py-3 text-sm font-semibold text-gray-900 transition hover:bg-white dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:bg-white/10">
            See what it does <FiArrowRight aria-hidden="true" />
          </a>
        </div>

        {/* Product frame */}
        <div className="mx-auto mt-12 max-w-5xl overflow-hidden rounded-3xl border border-accent-200/80 bg-white p-2.5 text-left shadow-2xl shadow-accent-600/15 dark:border-white/10 dark:bg-gray-900">
          <div className="flex h-9 items-center gap-3 px-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F56]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" />
            </div>
            <span className="truncate rounded-md bg-gray-100 px-3 py-0.5 font-mono text-xs text-gray-700 dark:bg-white/10 dark:text-gray-300">{host}</span>
          </div>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
            {m.video ? (
              <video controls playsInline preload="metadata" poster={m.videoPoster || m.images?.[0]} aria-label={m.title} className="absolute inset-0 h-full w-full bg-black object-contain">
                <source src={m.video} type="video/mp4" />
                {m.videoCaptions && <track kind="captions" src={m.videoCaptions} srcLang="en" label="English" default />}
              </video>
            ) : m.images?.[0] ? (
              <Image src={m.images[0]} alt={`${m.title} - ${m.summary}`} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 1000px" priority />
            ) : null}
          </div>
        </div>

        {stats.length > 0 && (
          <dl className="mx-auto mt-10 grid max-w-5xl grid-cols-2 gap-3 lg:grid-cols-4" style={{ margin: '2.5rem auto 0' }}>
            {stats.slice(0, 4).map((s) => (
              <div key={s.label} className={`${glass} p-4 text-center`}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-gradient font-extrabold" style={{ margin: 0, fontSize: 'clamp(1.5rem, 1.1rem + 1.5vw, 2.25rem)', lineHeight: 1.1 }}>{s.value}</dd>
                <p className="text-gray-700 dark:text-gray-300" style={{ margin: '0.35rem 0 0', fontSize: '0.8rem', lineHeight: 1.35 }} aria-hidden="true">{s.label}</p>
              </div>
            ))}
          </dl>
        )}
      </section>

      {/* Sections */}
      {sections.map((s, idx) => {
        const alt = idx % 2 === 1;
        const id = slugify(s.heading);

        if (s.kind === 'pain') {
          return (
            <Band key={id} alt={alt}>
              <Header section={s} subtitle={subs[s.heading]} />
              <div className="grid gap-4 md:grid-cols-2">
                {s.cards.map((c, i) => (
                  <article key={c.heading} id={slugify(c.heading)} className={`${glass} p-5 md:p-6`}>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-bold text-accent-700 dark:text-accent-300">{String(i + 1).padStart(2, '0')}</span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-100 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300">
                        <FiAlertTriangle aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-3 font-bold text-gray-900 dark:text-white" style={h3s}>{c.title}</h3>
                    <div className="mt-2"><Md source={c.body} /></div>
                    {c.chip && (
                      <p className="mt-3 inline-flex items-start gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200" style={{ margin: '0.75rem 0 0', fontSize: '0.75rem' }}>
                        <FiZap className="mt-0.5 shrink-0" aria-hidden="true" />
                        {c.chip.label}: {c.chip.text}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            </Band>
          );
        }

        if (s.kind === 'challenge') {
          return (
            <Band key={id} alt={alt}>
              <Header section={s} subtitle={subs[s.heading]} />
              <div className="space-y-4">
                {s.cards.map((c, i) => (
                  <article key={c.heading} id={slugify(c.heading)} className={`${glass} p-5 md:p-6`}>
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-600 font-mono text-sm text-white">{i + 1}</span>
                      <h3 className="pt-1 font-bold text-gray-900 dark:text-white" style={h3s}>{c.title}</h3>
                    </div>
                    {c.problem && c.solution ? (
                      <div className="mt-4 grid gap-3 md:grid-cols-2">
                        <div className="rounded-xl border border-gray-200 bg-white/60 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                          <p className="mb-1.5 flex items-center gap-1.5 font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-400" style={{ margin: '0 0 0.4rem', fontSize: '0.72rem' }}><FiAlertTriangle aria-hidden="true" /> Problem</p>
                          <Md source={c.problem} />
                        </div>
                        <div className="rounded-xl border border-accent-200 bg-accent-50/70 p-4 dark:border-accent-500/25 dark:bg-accent-500/10">
                          <p className="mb-1.5 flex items-center gap-1.5 font-semibold uppercase tracking-wide text-accent-800 dark:text-accent-300" style={{ margin: '0 0 0.4rem', fontSize: '0.72rem' }}><FiCheckCircle aria-hidden="true" /> Solution</p>
                          <Md source={c.solution} />
                        </div>
                      </div>
                    ) : (
                      <div className="mt-3"><Md source={c.body} /></div>
                    )}
                  </article>
                ))}
              </div>
            </Band>
          );
        }

        if (/key features/i.test(s.heading) && featureGroups.length > 0) {
          return (
            <Band key={id} alt={alt}>
              <Header section={s} subtitle={subs[s.heading]} />
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {splitGroups(s.body).map((g, i) => {
                  const Icon = featIcons[i % featIcons.length];
                  return (
                    <article key={g.title} id={slugify(g.title)} className={`${glass} p-5`}>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-100 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300">
                        <Icon aria-hidden="true" />
                      </span>
                      <h3 className="mt-3 font-bold text-gray-900 dark:text-white" style={h3s}>{g.title}</h3>
                      <div className="mt-2 text-sm [&_li]:my-1 [&_ul]:my-0 [&_ul]:pl-4">
                        <Md source={g.body} />
                      </div>
                    </article>
                  );
                })}
              </div>
            </Band>
          );
        }

        if (/technology stack/i.test(s.heading) && stackGroups.length > 0) {
          return (
            <Band key={id} alt={alt}>
              <Header section={s} subtitle={subs[s.heading]} />
              <div className="grid gap-4 md:grid-cols-2">
                {splitGroups(s.body).map((g) => (
                  <article key={g.title} id={slugify(g.title)} className={`${glass} p-5`}>
                    <h3 className="font-bold text-gray-900 dark:text-white" style={h3s}>{g.title}</h3>
                    <dl className="mt-3 space-y-2" style={{ margin: '0.75rem 0 0' }}>
                      {parseStackRows(g.body).map((r) => (
                        <div key={`${r.label}${r.value}`} className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 border-b border-accent-200/50 pb-2 last:border-0 dark:border-white/10">
                          {r.label && <dt className="text-xs font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-400">{r.label}</dt>}
                          <dd className="m-0 text-sm font-medium text-gray-900 dark:text-white">{r.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </article>
                ))}
              </div>
            </Band>
          );
        }

        // Overview, architecture, implementation, lessons, etc.: designed prose panel
        const body = /overview/i.test(s.heading) ? stripVideo(s.body) : s.body;
        const wide = /architect|implementation|decision|practice/i.test(s.heading);
        return (
          <Band key={id} alt={alt}>
            <Header section={s} subtitle={subs[s.heading]} />
            <div className={`mx-auto ${wide ? 'max-w-4xl' : 'max-w-3xl'} ${glass} p-5 sm:p-8`}>
              <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0 [&_p]:text-base">
                <CustomMDX source={body} />
              </div>
            </div>
          </Band>
        );
      })}

      {/* Final CTA */}
      <Band alt>
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-extrabold tracking-tight text-gray-900 dark:text-white" style={{ margin: 0, fontSize: 'clamp(1.8rem, 1.2rem + 2.6vw, 3rem)', lineHeight: 1.1 }}>
            See <span className="text-gradient">{mainTitle}</span> in action
          </h2>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {m.liveUrl && (
              <a href={m.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-accent-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-accent-600/30 hover:bg-accent-700">
                Open live demo <FiArrowUpRight aria-hidden="true" />
              </a>
            )}
            {m.githubUrl && (
              <a href={m.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-3 text-sm font-semibold text-white dark:bg-gray-800">
                <FaGithub aria-hidden="true" /> View source
              </a>
            )}
            <Link href="/contact" className="inline-flex items-center gap-2 rounded-full border border-gray-300 bg-white/60 px-6 py-3 text-sm font-semibold text-gray-900 hover:bg-white dark:border-white/20 dark:bg-transparent dark:text-white dark:hover:bg-white/10">
              Get in touch
            </Link>
          </div>
          {nextPost && (
            <Link href={`/work/${nextPost.slug}`} className={`${glass} group mt-10 flex items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-white dark:hover:bg-white/[0.08]`}>
              <span className="min-w-0">
                <span className="block text-xs font-medium uppercase tracking-wide text-gray-700 dark:text-gray-400">Next project</span>
                <span className="mt-1 block text-base font-semibold text-gray-900 group-hover:text-accent-700 dark:text-white dark:group-hover:text-accent-300 md:text-lg">{nextPost.title}</span>
              </span>
              <FiArrowRight className="shrink-0 text-gray-700 transition-transform group-hover:translate-x-1 dark:text-gray-300" aria-hidden="true" />
            </Link>
          )}
        </div>
      </Band>
    </div>
  );
}
