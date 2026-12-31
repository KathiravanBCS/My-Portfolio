import { notFound } from "next/navigation";
import { getPosts } from "@/lib/mdx";
import type { Metadata } from "next";
import { baseURL, work } from "@/config";
import { ProjectLanding } from "@/components/work/ProjectLanding";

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

  const all = getPosts(["src", "app", "work", "projects"]);
  const post = all.find((p) => p.slug === slugPath);

  if (!post) {
    notFound();
  }

  // Same ordering as the summary page, so "next project" matches.
  const sorted = [...all].sort(
    (a, b) => new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime()
  );
  const i = sorted.findIndex((p) => p.slug === post.slug);
  const next = i < sorted.length - 1 ? sorted[i + 1] : null;

  // OLD (case-study document layout with TOC and reading controls): docs/legacy/details-page-case-study.tsx.txt
  return (
    <div className="w-full">
      <ProjectLanding post={post} nextPost={next ? { slug: next.slug, title: next.metadata.title } : null} />
    </div>
  );
}
