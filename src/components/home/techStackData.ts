// Tech list + brand colours shared by the home Skills sections (SkillsSection and the old TechSkills).

import {
  SiJavascript,
  SiTypescript,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiMongodb,
  SiPostgresql,
  SiGit,
  SiAmazon,
  SiHtml5,
  SiCss3,
  SiMantine,
  SiMui ,
  SiNestjs,
  SiExpress,
  SiPhp,
  SiMysql,
  SiPrisma,
  SiGithub,
  SiWordpress,
  SiFigma,
  SiTailwindcss,
  SiFirebase,
  SiDocker,
  SiVercel,
  SiPython,
} from "react-icons/si";
import { FaWindows } from "react-icons/fa6";
import { CgCode } from "react-icons/cg";

export const techStack = [
  // Version Control
  { id: "git", name: "Git", icon: SiGit },
  { id: "github", name: "GitHub", icon: SiGithub },

  // Languages
  { id: "python", name: "Python", icon: SiPython },
  { id: "javascript", name: "JavaScript", icon: SiJavascript },
  { id: "typescript", name: "TypeScript", icon: SiTypescript },
  { id: "html5", name: "HTML5", icon: SiHtml5 },
  { id: "css3", name: "CSS3", icon: SiCss3 },

  // Frontend
  { id: "react", name: "React.js", icon: SiReact },
  { id: "nextjs", name: "Next.js", icon: SiNextdotjs },
  { id: "mui", name: "Material UI (MUI)", icon: SiMui  },
  { id: "mantine", name: "Mantine UI", icon: SiMantine },

  // Backend
  { id: "nodejs", name: "Node.js", icon: SiNodedotjs },
  { id: "nestjs", name: "NestJS", icon: SiNestjs },
  { id: "prisma", name: "Prisma ORM", icon: SiPrisma },

  // Databases
  { id: "mysql", name: "MySQL", icon: SiMysql },
  { id: "postgresql", name: "PostgreSQL", icon: SiPostgresql },

  // Cloud & Hosting
  { id: "azure", name: "Microsoft Azure", icon: FaWindows },
  { id: "aws", name: "Amazon Web Services (AWS)", icon: SiAmazon },
  { id: "firebase", name: "Firebase", icon: SiFirebase },
  { id: "vercel", name: "Vercel", icon: SiVercel },

  // CMS
  { id: "wordpress", name: "WordPress", icon: SiWordpress },

  // Tools
  { id: "vscode", name: "Visual Studio Code (VS Code)", icon: CgCode },
  { id: "dbeaver", name: "DBeaver", icon: SiMysql },
];

export const TECH_COLORS: Record<string, string> = {
  // Version Control
  Git: "#F05032",
  GitHub: "#ffffff",
  
  // Languages
  Python: "#3776AB",
  JavaScript: "#F7DF1E",
  TypeScript: "#3178C6",
  HTML5: "#E34C26",
  CSS3: "#1572B6",
  
  // Frontend
  "React.js": "#61DAFB",
  "Next.js": "#ffffff",
  "Material UI (MUI)": "#007FFF",
  "Mantine UI": "#339af0",
  
  // Backend
  "Node.js": "#339933",
  NestJS: "#E0234E",
  "Prisma ORM": "#2D3748",
  
  // Databases
  MySQL: "#00758F",
  PostgreSQL: "#4169E1",
  
  // Cloud & Hosting
  "Microsoft Azure": "#0078D4",
  "Amazon Web Services (AWS)": "#FF9900",
  Firebase: "#FFCA28",
  Vercel: "#ffffff",
  
  // CMS
  WordPress: "#21759B",
  
  // Tools
  "Visual Studio Code (VS Code)": "#007ACC",
  DBeaver: "#FFCB2A",
};

export const TECH_COLORS_LIGHT: Record<string, string> = {
  // Version Control
  Git: "#F05032",
  GitHub: "#000000",
  
  // Languages
  Python: "#3776AB",
  JavaScript: "#b8860b",
  TypeScript: "#3178C6",
  HTML5: "#E34C26",
  CSS3: "#1572B6",
  
  // Frontend
  "React.js": "#087ea4",
  "Next.js": "#000000",
  "Material UI (MUI)": "#007FFF",
  "Mantine UI": "#2b6cb0",
  
  // Backend
  "Node.js": "#339933",
  NestJS: "#E0234E",
  "Prisma ORM": "#2D3748",
  
  // Databases
  MySQL: "#00758F",
  PostgreSQL: "#4169E1",
  
  // Cloud & Hosting
  "Microsoft Azure": "#0078D4",
  "Amazon Web Services (AWS)": "#FF9900",
  Firebase: "#dd7200",
  Vercel: "#000000",
  
  // CMS
  WordPress: "#21759B",
  
  // Tools
  "Visual Studio Code (VS Code)": "#007ACC",
  DBeaver: "#000000",
};
