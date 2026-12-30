import { getPosts } from "@/lib/mdx";
import { FeaturedProjectsClient } from "@/components/home/FeaturedProjectsClient";
import { NextSectionArrow } from "@/components/home/NextSectionArrow";

export function FeaturedProjects() {
  const allProjects = getPosts(["src", "app", "work", "projects"]);

  const sortedProjects = allProjects.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  return (
    <section className="home-screen py-12 md:py-4">
      <div className="flex flex-col items-center gap-8 md:gap-5">
        {/* Header */}
        <div className="flex flex-col items-center gap-3">
          <p className="font-mono text-accent-600 dark:text-accent-400 text-sm tracking-widest uppercase">
            Featured Work
          </p>
          <h2 className="font-mono font-bold text-4xl sm:text-5xl tracking-tight text-gray-900 dark:text-white">
            Selected <span className="text-gradient">Projects</span>
          </h2>
        </div>

        <FeaturedProjectsClient projects={sortedProjects} />
      </div>
      <NextSectionArrow className="mt-6 md:mt-4" />
    </section>
  );
}
