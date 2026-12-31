import { notFound } from "next/navigation";
import { getPosts } from "@/lib/mdx";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { baseURL, work } from "@/config";
import { CaseStudySections } from "@/components/work/CaseStudySections";
import { TableOfContents } from "@/components/common/TableOfContents";
import { extractHeadings } from "@/lib/headings";
import { ReadingProgressBar } from "@/components/common/ReadingProgressBar";
import {
  ReadingProvider as BlogReadingProvider,
  ReadingFloatingControls as BlogFloatingControls,
  ReadingContentWrapper as BlogContentWrapper,
} from "@/components/common/ReadingControls";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  return getPosts(["src", "app", "work", "projects"]).map((post) => ({
    slug: post.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}): Promise<Metadata> {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  const post = getPosts(["src", "app", "work", "projects"]).find(
    (p) => p.slug === slugPath
  );

  if (!post) return {};

  return {
    title: `${post.metadata.title} - Full Document`,
    description: post.metadata.summary,
    openGraph: {
      title: post.metadata.title,
      description: post.metadata.summary,
      url: `${baseURL}${work.path}/${post.slug}/details`,
      images:
        post.metadata.images.length > 0
          ? [{ url: post.metadata.images[0] }]
          : [],
    },
  };
}

export default async function ProjectDetails({
  params,
}: {
  params: Promise<{ slug: string | string[] }>;
}) {
  const routeParams = await params;
  const slugPath = Array.isArray(routeParams.slug)
    ? routeParams.slug.join("/")
    : routeParams.slug || "";

  const post = getPosts(["src", "app", "work", "projects"]).find(
    (p) => p.slug === slugPath
  );

  if (!post) {
    notFound();
  }

  const headings = extractHeadings(post.content);
  const colon = post.metadata.title.indexOf(": ");
  const mainTitle = colon > 0 ? post.metadata.title.slice(0, colon) : post.metadata.title;
  const subtitle = post.metadata.tagline || (colon > 0 ? post.metadata.title.slice(colon + 2) : "");

  return (
    <BlogReadingProvider>
      <ReadingProgressBar />
      <BlogFloatingControls />

      <div className="min-h-screen py-10 md:py-16 overflow-x-hidden w-full">
        <div className="w-full px-4 sm:px-6 md:px-8 lg:px-12">

        {/* OLD back button, cover image, header and team block removed: see docs/legacy/details-page.old.tsx.txt */}
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6 flex max-w-4xl flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-700 dark:text-gray-300">
          <Link href={`/work/${post.slug}`} className="group inline-flex items-center gap-2 font-medium transition-colors hover:text-gray-900 dark:hover:text-white">
            <svg aria-hidden="true" className="h-4 w-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to {mainTitle}
          </Link>
          <span aria-hidden="true">•</span>
          <span>Case Study / Detailed View</span>
        </nav>

        {/* Header */}
        <header className="mb-8 max-w-4xl md:mb-10">
          <span className="mb-4 inline-flex rounded-full border border-accent-200 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent-700 dark:border-accent-500/30 dark:bg-accent-500/10 dark:text-accent-300">
            Case study • {post.metadata.pill || post.metadata.publishedAt.split("-")[0]}
          </span>
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-gray-900 dark:text-white sm:text-4xl md:text-5xl">
            {mainTitle}
          </h1>
          {subtitle && (
            <p className="text-gradient mt-1 text-lg font-semibold leading-snug sm:text-xl md:text-2xl">{subtitle}</p>
          )}
          {post.metadata.summary && (
            <p className="mt-4 text-base leading-relaxed text-gray-700 dark:text-gray-300 sm:text-lg">
              {post.metadata.summary}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2.5">
            {post.metadata.liveUrl && (
              <a href={post.metadata.liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-xl bg-accent-600 px-3.5 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-accent-700">
                View Live
              </a>
            )}
            {post.metadata.githubUrl && (
              <a href={post.metadata.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center rounded-xl bg-gray-900 px-3.5 py-2 text-sm font-semibold text-white shadow-md transition-colors hover:bg-gray-800 dark:bg-gray-800">
                GitHub
              </a>
            )}
          </div>
        </header>

        {/* Team section */}
        {post.metadata.team && post.metadata.team.length > 0 && (
          <div className="mb-10 flex max-w-4xl flex-wrap gap-4">
            {post.metadata.team.map((member) => (
              <div key={member.name} className="flex items-center gap-3 rounded-2xl border border-accent-200/70 bg-white/75 px-4 py-3 dark:border-white/10 dark:bg-white/[0.04]">
                <Image src={member.avatar} alt={member.name} width={40} height={40} className="rounded-full border border-gray-200 dark:border-gray-700" />
                <div>
                  <a href={member.linkedIn} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-gray-900 transition-colors hover:text-accent-700 dark:text-white dark:hover:text-accent-300">
                    {member.name}
                  </a>
                  <p className="text-xs text-gray-700 dark:text-gray-400">{member.role}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Mobile TOC */}
        <div className="max-w-4xl">
          <TableOfContents headings={headings} type="project" />
        </div>

        {/* Anchor for TOC visibility trigger */}
        <div id="project-content-start" className="h-0 w-0 pointer-events-none" aria-hidden="true" />

        {/* Project content */}
        <article className="max-w-4xl lg:mr-20 xl:mr-35">
          <BlogContentWrapper>
            <CaseStudySections content={post.content} subtitles={post.metadata.sectionSubtitles} />
          </BlogContentWrapper>
        </article>

        {/* Anchor for TOC hide trigger */}
        <div id="project-content-end" className="h-0 w-0 pointer-events-none" aria-hidden="true" />

      </div>
    </div>
    </BlogReadingProvider>
  );
}
