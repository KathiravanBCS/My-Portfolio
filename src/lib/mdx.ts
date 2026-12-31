import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { notFound } from "next/navigation";

type Team = {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
};

type Metadata = {
  title: string;
  subtitle?: string;
  publishedAt: string;
  summary: string;
  image?: string;
  images: string[];
  tag?: string;
  category?: string;
  team: Team[];
  link?: string;
  liveUrl?: string;
  githubUrl?: string;
  video?: string;
  videoPoster?: string;
  videoCaptions?: string;
  // Optional detail-page extras (all derived from existing fields when absent)
  tagline?: string;
  pill?: string;
  chips?: string[];
  highlights?: { title: string; text: string }[];
  facts?: string[];
  sectionSubtitles?: Record<string, string>;
  stats?: { value: string; label: string }[];
};

function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) {
    notFound();
  }

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

function readMDXFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);

  const metadata: Metadata = {
    title: data.title || "",
    subtitle: data.subtitle || "",
    publishedAt: data.publishedAt,
    summary: data.summary || "",
    image: data.image || "",
    images: data.images || [],
    tag: data.tag || [],
    category: data.category || "",
    team: data.team || [],
    link: data.link || "",
    liveUrl: data.liveUrl || "",
    githubUrl: data.githubUrl || "",
    video: data.video || "",
    videoPoster: data.videoPoster || "",
    videoCaptions: data.videoCaptions || "",
    tagline: data.tagline || "",
    pill: data.pill || "",
    chips: data.chips || [],
    highlights: data.highlights || [],
    facts: data.facts || [],
    sectionSubtitles: data.sectionSubtitles || {},
    stats: data.stats || [],
  };

  return { metadata, content };
}

function getMDXData(dir: string) {
  const mdxFiles = getMDXFiles(dir);
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file));
    const slug = path.basename(file, path.extname(file));

    return {
      metadata,
      slug,
      content,
    };
  });
}

export function getPosts(customPath = ["", "", "", ""]) {
  const postsDir = path.join(process.cwd(), ...customPath);
  return getMDXData(postsDir);
}
