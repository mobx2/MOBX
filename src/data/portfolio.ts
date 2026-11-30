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
    id: "menumasry",
    title: "MenuMasry",
    subtitle: "Multi-Tenant Restaurant SaaS",
    roleLabel: "DIGITAL MENU & ORDERING SAAS",
    blurb: {
      before:
        "Restaurants and local shops publish a menu as soon as they sign up, manage unlimited items, receive orders, and track ",
      highlight: "where customers discover them",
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
      "Built a self-serve menu and ordering SaaS for restaurants and local shops. Businesses can publish a digital menu immediately after signup, manage unlimited menu items, receive orders, and track visits from QR codes on packaging, cards, and tables, as well as links shared across Facebook, TikTok, and other social platforms. The platform helps businesses avoid repeated menu printing and reduce reliance on delivery apps whose commissions can reach 30%.",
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
    subtitle: "Digital Ordering Ecosystem",
    roleLabel: "WEB · MOBILE · ADMIN · POS",
    blurb: {
      before:
        "A complete customer and operations ecosystem brings the brand's digital channels and call-center ordering ",
      highlight: "into one system",
      after: ".",
    },
    category: "Production & Client Platforms",
    badge: "Digital Ecosystem",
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
      "MOBX Studio designed and built El Fakharany Pastry's complete digital ecosystem: a brand landing page, online store, digital menu, mobile app, full admin dashboard, and a dedicated POS for call-center order intake. The dashboard gives the team centralized control over the ecosystem's products, menus, orders, customers, store operations, marketing, and settings.",
    liveUrl: "http://elfakharanypastry.com/",
    coverImage: getScreenshotUrl(
      "صور الفخراني",
      "screenshot-2026-11-27-193103.png",
    ),
    coverImages: [
      getScreenshotUrl("صور الفخراني", "screenshot-2026-11-27-193103.png"),
      getScreenshotUrl(
        "صور الفخراني",
        "Screenshot from 2026-11-27 19-32-17.png",
      ),
      getScreenshotUrl(
        "صور الفخراني",
        "WhatsApp Image 2026-11-27 at 7.35.41 PM.jpeg",
      ),
      getScreenshotUrl("صور الفخراني", "screenshot-2026-11-27-193722.png"),
    ],
    screenshotFolder: "صور الفخراني",
    screenshots: [
      "screenshot-2026-11-27-193103.png",
      "Screenshot from 2026-11-27 19-32-17.png",
      "screenshot-2026-11-27-193315.png",
      "WhatsApp Image 2026-11-27 at 7.35.41 PM.jpeg",
      "screenshot-2026-11-27-193722.png",
      "screenshot-2026-11-27-193830.png",
    ],
  },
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
    coverImage: getScreenshotUrl(
      "صور كينج تال",
      "screenshot-2026-11-27-194113.png",
    ),
    coverImages: [
      getScreenshotUrl("صور كينج تال", "screenshot-2026-11-27-194113.png"),
      getScreenshotUrl("صور كينج تال", "screenshot-2026-11-27-194135.png"),
      getScreenshotUrl(
        "صور كينج تال",
        "WhatsApp Image 2026-11-27 at 7.44.23 PM (1).jpeg",
      ),
      getScreenshotUrl(
        "صور كينج تال",
        "screenshot-2026-11-27-194159-financial-blur.png",
      ),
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
