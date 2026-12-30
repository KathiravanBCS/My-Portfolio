import { getPosts } from "@/lib/mdx";
import { FeaturedProjectsClient } from "@/components/home/FeaturedProjectsClient";
import { CONTAINER, EYEBROW, SECTION, TITLE } from "@/components/home/sectionStyles";

export function FeaturedProjects() {
  const allProjects = getPosts(["src", "app", "work", "projects"]);

  const sortedProjects = allProjects.sort((a, b) => {
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });

  return (
    <section id="featured-work" aria-labelledby="featured-work-title" className={SECTION}>
      <div className={CONTAINER}>
        <FeaturedProjectsClient
          projects={sortedProjects}
          header={
            <div>
              <p className={EYEBROW}>Featured Work</p>
              <h2 id="featured-work-title" className={TITLE}>
                Selected <span className="text-gradient">Projects</span>
              </h2>
            </div>
          }
        />
      </div>
    </section>
  );
}

/* Old, taller layout (centred header, big cards), kept for reference:
  return (
    <section className="w-full">
      <div className="flex flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3">
          <p className="font-mono text-accent-600 dark:text-accent-400 text-sm tracking-widest uppercase">
            Featured Work
          </p>
          <h2 className="font-mono font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight text-gray-900 dark:text-white">
            Selected <span className="text-gradient">Projects</span>
          </h2>
        </div>

        <FeaturedProjectsClient projects={sortedProjects} />
      </div>
    </section>
  );
*/
