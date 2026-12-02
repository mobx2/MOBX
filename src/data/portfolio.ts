export interface SiteIdentity {
  name: string;
  brand: string;
  domain: string;
  role: string;
  location: string;
  email: string;
  githubUrl: string;
  githubHandle: string;
  summary: string;
}

export interface SkillGroup {
  title: string;
  items: readonly string[];
}

export interface ExperienceItem {
  role: string;
  company: string;
  period: string;
  highlights: readonly string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
}

export interface CertificateItem {
  title: string;
  issuer: string;
}

export interface ServiceItem {
  id: "websites" | "mobile" | "digital-products" | "brand-systems";
  index: string;
  title: string;
  description: string;
  deliverables: readonly string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  roleLabel?: string;
  blurb?: {
    before: string;
    highlight: string;
    after?: string;
  };
  category: "Production & Client Platforms" | "Agency & Concept Archive";
  badge?: string;
  stack: readonly string[];
  description: string;
  liveUrl?: string;
  coverImage?: string;
  coverImages?: readonly string[];
  screenshotFolder?: string;
  screenshots: readonly string[];
}

export const SITE_IDENTITY: SiteIdentity = {
  name: "MOBX Studio",
  brand: "MOBX Studio",
  domain: "mobx.site",
  role: "Digital Product Studio",
  location: "Egypt",
  email: "hello@mobx.site",
  githubUrl: "https://github.com/mobx2",
  githubHandle: "mobx2",
  summary:
    "MOBX Studio is a digital product studio building websites, mobile apps, digital products, and brand systems — with React, Next.js, React Native, and TypeScript, from strategy to launch.",
};

export const SERVICES: readonly ServiceItem[] = [
  {
    id: "websites",
    index: "01",
    title: "Websites & E-commerce",
    description:
      "Marketing sites, storefronts, and content platforms engineered for speed, SEO, and conversion.",
    deliverables: ["Next.js", "Storefronts", "Headless CMS"],
  },
  {
    id: "mobile",
    index: "02",
    title: "Mobile Apps",
    description:
      "iOS and Android products with React Native and Expo — from the first build to store release.",
    deliverables: ["React Native", "Expo", "Arabic RTL"],
  },
  {
    id: "digital-products",
    index: "03",
    title: "Digital Products",
    description:
      "Multi-tenant SaaS, dashboards, and internal tools designed to scale with the business.",
    deliverables: ["SaaS", "Dashboards", "APIs"],
  },
  {
    id: "brand-systems",
    index: "04",
    title: "Brand Systems",
    description:
      "Identity, motion, and design systems that keep every touchpoint consistent and recognizable.",
    deliverables: ["Identity", "Motion", "Design Systems"],
  },
];

export const SKILL_GROUPS: readonly SkillGroup[] = [
  {
    title: "Front-End & Mobile",
    items: [
      "JavaScript (ES6+)",
      "TypeScript",
      "React",
      "Next.js (App Router, SSR, Server Actions)",
      "React Native (Expo)",
      "Tailwind CSS",
      "shadcn/ui",
      "Radix UI",
      "Responsive & RTL Design",
    ],
  },
  {
    title: "State, Data & Cloud",
    items: [
      "TanStack Query",
      "Zustand",
      "Context API",
      "React Hook Form",
      "Zod",
      "REST APIs",
      "Supabase (Auth, Postgres, SSR)",
      "Cloudflare R2",
    ],
  },
  {
    title: "Tooling & Delivery",
    items: [
      "Git & GitHub",
      "Vite",
      "Monorepos",
      "i18next",
      "Recharts",
      "ApexCharts",
      "Framer Motion",
      "Vercel",
      "AI Workflows (Expo Mobile & Edge Functions)",
    ],
  },
];

export const EXPERIENCES: readonly ExperienceItem[] = [
  {
    role: "Full-Stack & Mobile Developer",
    company: "Production Client & SaaS Platforms",
    period: "Aug 2025 – Present",
    highlights: [
      "Developed and shipped production web and mobile platforms including multi-tenant SaaS, e-commerce storefronts, React Native (Expo) apps, and custom CMS/admin dashboards using React, Next.js (App Router, SSR), TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Zustand, Supabase, and Cloudflare R2.",
      "Owned end-to-end delivery from responsive RTL/LTR UI implementation and API/database integration to deployment, performance optimization, and AI-assisted mobile/backend workflows.",
    ],
  },
];

export const EDUCATION: EducationItem = {
  institution: "Mansoura University",
  degree: "B.A. Candidate, Faculty of Specific Education",
  period: "Sep 2022 – Expected 2026",
};

export const CERTIFICATES: readonly CertificateItem[] = [
  {
    title: "MTA: React JS",
    issuer: "MaharaTech (ITI)",
  },
  {
    title: "JavaScript Algorithms and Data Structures",
    issuer: "freeCodeCamp",
  },
  {
    title: "Introduction to Linux",
    issuer: "The Linux Foundation",
  },
  {
    title: "MTA: Introduction to Programming Using JavaScript",
    issuer: "MaharaTech (ITI)",
  },
  {
    title: "Responsive Web Design",
    issuer: "freeCodeCamp",
  },
];

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "king-tal",
    title: "King Tal",
    subtitle: "B2B & B2C Commerce Ecosystem",
    roleLabel: "PRODUCT-SPECIFIC VOLUME PRICING",
    blurb: {
      before:
        "Business and retail buyers get pricing based on the quantity of each product, with ",
      highlight: "200K+ in sales in under a month",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "Commerce Platform",
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase SSR",
      "ApexCharts",
      "FullCalendar",
      "Expo",
    ],
    description:
      "MOBX Studio designed and built King Tal as a B2B and B2C commerce platform. Every product can have its own quantity thresholds, moving buyers into wholesale and further-discounted price tiers as order quantities increase. The admin dashboard brings together the catalog, inventory, orders, customer accounts and balances, delivery operations, treasury, expenses, employee permissions, and system activity. King Tal surpassed 200,000 in sales in less than a month.",
    coverImage: "/covers/king-tal.webp",
    coverImages: [
      "/covers/king-tal.webp",
      "/covers/king-tal-mobile.webp",
    ],
    screenshotFolder: "صور كينج تال",
    screenshots: [
      "screenshot-2026-11-27-194113.png",
      "screenshot-2026-11-27-194135.png",
      "screenshot-2026-11-27-194159-financial-blur.png",
      "screenshot-2026-11-27-194214.png",
      "screenshot-2026-11-27-194237-financial-blur.png",
      "WhatsApp Image 2026-11-27 at 7.44.23 PM (1).jpeg",
      "WhatsApp Image 2026-11-27 at 7.44.23 PM.jpeg",
      "WhatsApp Image 2026-11-27 at 7.44.22 PM (1).jpeg",
      "WhatsApp Image 2026-11-27 at 7.44.22 PM.jpeg",
    ],
  },
];

export function getScreenshotUrl(folder: string, filename: string): string {
  return encodeURI(`/${folder}/${filename}`);
}
