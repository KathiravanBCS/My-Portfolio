import type { Metadata } from "next";
import { home, about, person, baseURL } from "@/config";
import { HomeHero } from "@/components/home/HomeHero";
// Old, spread-out Skills grid; replaced by SkillsSection.
// import { TechSkills } from "@/components/home/TechSkills";
import { SkillsSection } from "@/components/home/SkillsSection";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
// Old, taller GitHub section; replaced by GitHubActivity.
// import { GitHubStats } from "@/components/home/GitHubStats";
import { GitHubActivity } from "@/components/home/GitHubActivity";
import { GetInTouch } from "@/components/home/GetInTouch";
import { getGitHubPageData } from "@/lib/github";

// Rebuild the page (and refresh GitHub data) at most once an hour.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: home.title,
  description: home.description,
  openGraph: {
    title: home.title,
    description: home.description,
    url: `${baseURL}${home.path}`,
    images: [{
      url: `${baseURL}${home.image}`,
      width: 1200,
      height: 630,
      alt: "Kathiravan V - Full-Stack Developer",
    }],
  },
};

export default async function Home() {
  const githubData = await getGitHubPageData();

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Hero Section */}
      <HomeHero />

      {/* Tech Skills Section */}
      {/* <TechSkills /> */}
      <SkillsSection />

      {/* GitHub Stats Section (old) */}
      {/* <GitHubStats data={githubData} /> */}
      <GitHubActivity data={githubData} />

      {/* Featured Projects Section */}
      <FeaturedProjects />

      {/* Get In Touch Section */}
      <GetInTouch />
    </div>
  );
}
