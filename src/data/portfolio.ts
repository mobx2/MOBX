export interface SiteIdentity {
  name: string;
  brand: string;
  domain: string;
  role: string;
  location: string;
  email: string;
  phoneDisplay: string;
  phoneHref: string;
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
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
  name: "Ibraheem Shaheen",
  brand: "MOBX",
  domain: "mobx.site",
  role: "Full-Stack & Mobile Developer",
  location: "Egypt",
  email: "ibraheemshaheen54@gmail.com",
  phoneDisplay: "+20 102 965 4794",
  phoneHref: "tel:+201029654794",
  githubUrl: "https://github.com/mobx2",
  githubHandle: "mobx2",
  linkedinUrl: "https://www.linkedin.com/in/ibraheemshaheen/",
  summary:
    "Full-Stack & Mobile Developer specializing in React, Next.js, React Native, and TypeScript to build fast, scalable web applications, mobile apps, multi-tenant SaaS platforms, ecommerce storefronts, and custom admin dashboards.",
};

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
    id: "menumasry",
    title: "MenuMasry",
    subtitle: "Multi-Tenant Restaurant SaaS",
    roleLabel: "RESTAURANT ORDERING SAAS",
    blurb: {
      before:
        "Cafes and restaurants launch digital menus and direct online ordering, turning guests into ",
      highlight: "commission-free orders",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "Multi-Tenant SaaS",
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "TanStack Query",
      "Recharts",
      "React Hook Form",
      "Zod",
    ],
    description:
      "Architected a multi-tenant restaurant menu and ordering SaaS with isolated route groups for marketing/SEO, customer storefronts, restaurant owner dashboards, and a super-admin portal. Implemented Server Actions, Recharts analytics dashboards, guided onboarding flows, and schema-validated forms using React Hook Form and Zod.",
    coverImage: "/covers/menumasry.webp",
    screenshotFolder: "صور منيو مصري",
    screenshots: [
      "screenshot-2026-11-27-192526.png",
      "Screenshot from 2026-11-27 19-28-54.png",
      "screenshot-2026-11-27-192731.png",
      "screenshot-2026-11-27-192638.png",
      "screenshot-2026-11-27-192820.png",
    ],
  },
  {
    id: "el-fakharany-pastry",
    title: "El Fakharany Pastry",
    subtitle: "E-Commerce Suite",
    roleLabel: "FOOD DELIVERY & BRANCH SUITE",
    blurb: {
      before:
        "A leading pastry brand takes orders across web, mobile, and call center — running every branch ",
      highlight: "from one live system",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "Web, Admin & Mobile",
    stack: [
      "Next.js",
      "React",
      "TypeScript",
      "Supabase",
      "Zustand",
      "Radix UI",
      "TanStack Query",
    ],
    description:
      "Engineered the production web ecosystem comprising an online ordering storefront, interactive digital menu, brand landing page, and Next.js admin dashboard with Radix UI and TanStack Query. Delivered the companion Expo mobile app (Arabic RTL) and Supabase Edge Functions for WhatsApp/SMS OTP authentication and live order-status notifications.",
    liveUrl: "http://elfakharanypastry.com/",
    coverImage: "/covers/el-fakharany-pastry.webp",
    coverImages: [
      "/covers/el-fakharany-pastry.webp",
      "/covers/el-fakharany-mobile.webp",
      "/covers/el-fakharany-dashboard.webp",
    ],
    screenshotFolder:
      "Elfakharany Pastry - laning page - smart menu - Food deleviry web app - profisinal dashboard",
    screenshots: [
      "Screenshot from 2026-06-12 07-52-25.png",
      "Screenshot from 2026-06-12 07-52-29.png",
      "Screenshot from 2026-06-12 07-52-45.png",
      "Screenshot from 2026-06-12 07-52-50.png",
      "Screenshot from 2026-06-12 07-53-02.png",
      "Screenshot from 2026-06-12 07-53-05.png",
      "Screenshot from 2026-06-12 07-53-10.png",
      "Screenshot from 2026-06-12 07-53-12.png",
      "WhatsApp Image 2026-06-12 at 8.04.06 AM.jpeg",
      "WhatsApp Image 2026-06-12 at 8.04.06 AM (1).jpeg",
      "WhatsApp Image 2026-06-12 at 8.04.06 AM (2).jpeg",
      "WhatsApp Image 2026-06-12 at 8.04.06 AM (3).jpeg",
      "WhatsApp Image 2026-06-12 at 8.04.06 AM (4).jpeg",
    ],
  },
  {
    id: "king-tal",
    title: "King Tal",
    subtitle: "Monorepo Web & Admin",
    roleLabel: "B2B & RETAIL COMMERCE PLATFORM",
    blurb: {
      before:
        "Aluminum and UPVC workshops order supplies at live wholesale or retail tiers, with stock and sales ",
      highlight: "tracked in real time",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "Freelance",
    stack: [
      "Next.js",
      "TypeScript",
      "Supabase SSR",
      "ApexCharts",
      "FullCalendar",
      "Expo",
    ],
    description:
      "Structured a TypeScript monorepo sharing Supabase database types across the Next.js storefront and companion Expo mobile app with WhatsApp OTP verification. Designed the Next.js admin dashboard featuring ApexCharts analytics, FullCalendar scheduling, and interactive drag-and-drop category/media workflows.",
    coverImage: "/covers/king-tal.webp",
    coverImages: ["/covers/king-tal.webp", "/covers/king-tal-mobile.webp"],
    screenshotFolder: "صور كينج تال",
    screenshots: [
      "screenshot-2026-11-27-194113.png",
      "screenshot-2026-11-27-194135.png",
      "screenshot-2026-11-27-194159.png",
      "screenshot-2026-11-27-194214.png",
      "screenshot-2026-11-27-194237.png",
      "WhatsApp Image 2026-11-27 at 7.44.23 PM (1).jpeg",
      "WhatsApp Image 2026-11-27 at 7.44.23 PM.jpeg",
      "WhatsApp Image 2026-11-27 at 7.44.22 PM (1).jpeg",
      "WhatsApp Image 2026-11-27 at 7.44.22 PM.jpeg",
    ],
  },
  {
    id: "alorouba-foods",
    title: "Alorouba Foods",
    subtitle: "E-Commerce & Admin",
    roleLabel: "WHOLESALE & RETAIL FOOD STORE",
    blurb: {
      before:
        "Households and local merchants shop staple food products directly from the factory ",
      highlight: "for faster nationwide delivery",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "Arabic RTL",
    stack: ["Next.js", "React", "Vite", "Tailwind CSS", "Cloudflare R2"],
    description:
      "Developed an Arabic RTL wholesale and retail food storefront with Next.js App Router, JSON-LD SEO, blog system, and Cloudflare R2 media delivery, paired with a React and Vite admin dashboard for managing products, orders, and content.",
    coverImage: "/covers/alorouba-foods.webp",
    screenshotFolder: "صور العروبة فودز",
    screenshots: [
      "screenshot-2026-11-27-194508.png",
      "screenshot-2026-11-27-194528.png",
      "screenshot-2026-11-27-194546.png",
      "screenshot-2026-11-27-194607.png",
    ],
  },
  {
    id: "wael-elgendy",
    title: "Wael Elgendy",
    subtitle: "Official MP Portal & CMS",
    roleLabel: "PUBLIC CITIZEN PORTAL",
    blurb: {
      before:
        "Constituents follow parliamentary updates, book office appointments, and submit requests ",
      highlight: "directly to their representative",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "Public Portal & CMS",
    stack: ["React", "TypeScript", "Vite", "Supabase", "shadcn/ui"],
    description:
      "Delivered the official public portal and custom CMS admin dashboard for an Egyptian Member of Parliament, enabling live content publishing, citizen request management, and client-side PDF export.",
    liveUrl: "https://waelelgendy.com/",
    coverImage: "/covers/wael-elgendy.webp",
    screenshotFolder:
      "النائب وائل الجندي - موقع خاص بالنائب فيه اخباره ومعلومات عنه وداش بورد احترافيه لكن مش هيتم عرضها حفظاً علي امان بيانات المواطنين",
    screenshots: [
      "Screenshot from 2026-06-12 07-53-15.png",
      "Screenshot from 2026-06-12 07-53-18.png",
      "Screenshot from 2026-06-12 07-53-21.png",
      "Screenshot from 2026-06-12 07-53-23.png",
      "Screenshot from 2026-06-12 07-53-29.png",
      "Screenshot from 2026-06-12 07-53-33.png",
    ],
  },
  {
    id: "riaza-egypt",
    title: "Riaza Egypt",
    subtitle: "Agricultural E-Commerce & Admin",
    roleLabel: "AGRICULTURAL COMMERCE & ERP",
    blurb: {
      before:
        "Farmers and distributors source fertilizers and crop supplies online, while management runs ",
      highlight: "inventory, fleets, and sales",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "E-Commerce & ERP",
    stack: ["Next.js", "React", "Tailwind CSS", "Cloudflare R2"],
    description:
      "Engineered an agricultural e-commerce platform and dynamic storefront (hero/featured sliders, product catalog, and authorized distributors directory) with Next.js App Router and Cloudflare R2 AVIF media delivery, paired with an admin dashboard and companion mobile app (in development).",
    liveUrl: "https://reyaza.startagency.net/",
    coverImage: "/covers/riaza-egypt.webp",
    coverImages: [
      "/covers/riaza-egypt.webp",
      "/covers/riaza-egypt-mobile.webp",
    ],
    screenshotFolder:
      "شركة رياذا لأسمدة النباتات - موقع تجارة الكترونيه - داش بورد احترافيه جداً لإدارة الطلبات والمخزون والمنادي (يعني نقدر نقول erp)",
    screenshots: [
      "Screenshot from 2026-06-12 07-51-19.png",
      "Screenshot from 2026-06-12 07-51-22.png",
      "Screenshot from 2026-06-12 07-51-25.png",
      "Screenshot from 2026-06-12 07-51-39.png",
      "Screenshot from 2026-06-12 07-52-00.png",
      "Screenshot from 2026-06-12 07-52-02.png",
      "Screenshot from 2026-06-12 07-52-06.png",
      "Screenshot from 2026-06-12 07-52-13.png",
      "Screenshot from 2026-06-12 07-52-19.png",
      "Screenshot from 2026-06-12 07-52-21.png",
    ],
  },
  {
    id: "educational-platform-mvp",
    title: "Educational Platform MVP",
    subtitle: "Student & Teacher Portal",
    category: "Agency & Concept Archive",
    badge: "MVP",
    stack: ["React", "Next.js", "Tailwind CSS"],
    description:
      "Dual-interface educational MVP with secure content delivery, subscription management, and student session tracking.",
    liveUrl: "https://platform-v110.vercel.app",
    screenshotFolder:
      "MVP منصة تعليميه للطالب والمعلم ادارة محتوي ادارة اشتراكات ادارة جلسات الطلبه علي مستوي عالي من الحمايه",
    screenshots: [
      "Screenshot from 2026-06-12 07-50-59.png",
      "Screenshot from 2026-06-12 07-51-04.png",
      "Screenshot from 2026-06-12 07-51-08.png",
      "Screenshot from 2026-06-12 07-51-11.png",
      "Screenshot from 2026-06-12 07-51-16.png",
    ],
  },
  {
    id: "epark-landing-page",
    title: "ePark Landing Page",
    subtitle: "Service Showcase",
    category: "Agency & Concept Archive",
    stack: ["React", "Tailwind CSS"],
    description:
      "High-conversion landing page showcasing ePark services and features.",
    liveUrl: "https://eparkeg.startagency.net/",
    screenshots: [],
  },
];

export function getScreenshotUrl(folder: string, filename: string): string {
  return encodeURI(`/${folder}/${filename}`);
}
