import type { ReactNode } from 'react';
import { FiAlertTriangle, FiFilter, FiEdit3, FiGrid, FiZap, FiCheckCircle } from 'react-icons/fi';
import { CustomMDX, getComponents } from '@/components/common/mdx';
import { slugify } from '@/lib/headings';
import { splitSections, type CaseCard } from '@/lib/caseStudy';

const painIcons = [FiAlertTriangle, FiFilter, FiEdit3, FiGrid];

const card =
  'rounded-2xl border border-accent-200/70 bg-white/75 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04]';

// Body text follows the reading-size control (--blog-text-size set by ReadingContentWrapper).
const bodySize = { fontSize: 'calc(var(--blog-text-size, 18px) * 0.88)', lineHeight: 1.65, margin: 0 } as const;
// Inline styles beat the global .blog-content heading/paragraph rules.
const h2Style = { margin: '0.6rem 0 0', fontSize: 'clamp(1.5rem, 1.1rem + 1.4vw, 1.875rem)', lineHeight: 1.2 } as const;
const h3Style = { margin: 0, fontSize: 'clamp(1rem, 0.95rem + 0.3vw, 1.125rem)', lineHeight: 1.3 } as const;
const smallP = { margin: 0, fontSize: '0.75rem', lineHeight: 1.4 } as const;

// Inline markdown (bold, code, links) inside a card, rendered as a plain paragraph.
function Inline({ source }: { source: string }) {
  const base = getComponents();
  const components = {
    ...base,
    p: ({ children }: { children: ReactNode }) => (
      <p className="text-gray-700 dark:text-gray-300" style={bodySize}>
        {children}
      </p>
    ),
  };
  return <CustomMDX source={source} components={components as typeof base} />;
}

function SectionHeader({ heading, subtitle }: { heading: string; subtitle?: string }) {
  return (
    <header className="mb-5">
      <span className="inline-flex rounded-full border border-accent-200 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-700 dark:border-accent-500/30 dark:bg-accent-500/10 dark:text-accent-300">
        Case study • {heading}
      </span>
      <h2 id={slugify(heading)} style={h2Style} className="scroll-mt-24 font-bold tracking-tight text-gray-900 dark:text-white">
        {heading}
      </h2>
      {subtitle && <p style={{ margin: '0.4rem 0 0', fontSize: '0.95rem' }} className="text-gray-700 dark:text-gray-300">{subtitle}</p>}
    </header>
  );
}

function Chip({ chip }: { chip: NonNullable<CaseCard['chip']> }) {
  return (
    <p style={{ ...smallP, marginTop: '0.75rem' }} className="inline-flex max-w-full items-start gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-200">
      <FiZap className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {chip.label}: {chip.text}
      </span>
    </p>
  );
}

export function CaseStudySections({
  content,
  subtitles = {},
}: {
  content: string;
  subtitles?: Record<string, string>;
}) {
  const sections = splitSections(content);

  return (
    <div className="space-y-14 md:space-y-16">
      {sections.map((s) => (
        <section key={s.heading} aria-labelledby={slugify(s.heading)}>
          <SectionHeader heading={s.heading} subtitle={subtitles[s.heading]} />

          {s.kind === 'pain' && (
            <div className="space-y-3">
              {s.cards.map((c, i) => {
                const Icon = painIcons[i % painIcons.length];
                return (
                  <article key={c.heading} className={`${card} flex gap-3 p-4 sm:gap-4 sm:p-5`}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-100 text-accent-700 dark:bg-accent-500/15 dark:text-accent-300">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 id={slugify(c.heading)} style={h3Style} className="scroll-mt-24 font-semibold text-gray-900 dark:text-white">
                        {c.title}
                      </h3>
                      <div style={{ marginTop: 4 }}>
                        <Inline source={c.body} />
                      </div>
                      {c.chip && <Chip chip={c.chip} />}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {s.kind === 'challenge' && (
            <div className="space-y-3">
              {s.cards.map((c, i) => (
                <article key={c.heading} className={`${card} p-4 sm:p-5`}>
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-600 font-mono text-sm text-white">
                      {i + 1}
                    </span>
                    <h3 id={slugify(c.heading)} style={{ ...h3Style, paddingTop: 4 }} className="scroll-mt-24 font-semibold text-gray-900 dark:text-white">
                      {c.title}
                    </h3>
                  </div>
                  {c.problem && c.solution ? (
                    <div className="mt-3 grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-gray-200 bg-white/60 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                        <p style={{ ...smallP, marginBottom: '0.25rem' }} className="flex items-center gap-1.5 font-semibold uppercase tracking-wide text-gray-700 dark:text-gray-400">
                          <FiAlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> Problem
                        </p>
                        <Inline source={c.problem} />
                      </div>
                      <div className="rounded-xl border border-accent-200 bg-accent-50/70 p-3 dark:border-accent-500/25 dark:bg-accent-500/10">
                        <p style={{ ...smallP, marginBottom: '0.25rem' }} className="flex items-center gap-1.5 font-semibold uppercase tracking-wide text-accent-800 dark:text-accent-300">
                          <FiCheckCircle className="h-3.5 w-3.5" aria-hidden="true" /> Solution
                        </p>
                        <Inline source={c.solution} />
                      </div>
                    </div>
                  ) : (
                    <div className="mt-2">
                      <Inline source={c.body} />
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {s.kind === 'prose' && (
            <div className={`${card} p-4 sm:p-6`}>
              <div className="[&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                <CustomMDX source={s.body} />
              </div>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
