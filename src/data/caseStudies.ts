import { getScreenshotUrl, PROJECTS, type ProjectItem } from "@/data/portfolio";

export interface CaseStudyMedia {
  /** Swap to "video" once a recorded walkthrough clip is added. */
  type: "image" | "video";
  src: string;
  poster?: string;
  alt: string;
  caption: string;
  /**
   * "studio" renders full-bleed 16:10 pre-composed studio covers.
   * "browser" floats a desktop screenshot inside a clean window over the project gradient.
   * "phone" floats a mobile screen inside a centered titanium iPhone over the project gradient.
   */
  frame: "studio" | "browser" | "phone";
  chromeTheme?: "light" | "dark";
  urlLabel?: string;
}

export interface CaseStudySection {
  eyebrow: string;
  paragraphs: readonly string[];
  media?: CaseStudyMedia;
}

export interface CaseStudyStat {
  value: string;
  label: string;
}

export interface CaseStudyData {
  slug: string;
  accentLight: string;
  accentDark: string;
  stageBgLight: string;
  stageBgDark: string;
  leadStatement: string;
  meta: {
    role: string;
    audience: string;
    scope: string;
    platforms: string;
  };
  heroCaption: string;
  heroMedia: CaseStudyMedia;
  problem: {
    eyebrow: string;
    paragraphs: readonly string[];
  };
  quote: {
    text: string;
    attribution: string;
  };
  sections: readonly CaseStudySection[];
  impact: {
    eyebrow: string;
    paragraphs: readonly string[];
    stats: readonly CaseStudyStat[];
  };
}

export const CASE_STUDIES: Record<string, CaseStudyData> = {
  menumasry: {
    slug: "menumasry",
    accentLight: "#9A6B21",
    accentDark: "#DFB366",
    stageBgLight:
      "linear-gradient(135deg, #efe8dc 0%, #e4d6be 52%, #eadfcd 100%)",
    stageBgDark:
      "linear-gradient(135deg, #17140f 0%, #241c11 52%, #12100d 100%)",
    leadStatement:
      "A restaurant ordering platform that lets cafes and eateries launch digital menus and accept direct orders without paying aggregator commissions.",
    meta: {
      role: "Founder & Product Engineer",
      audience: "Restaurants & Cafes",
      scope: "Product, Storefronts & Admin",
      platforms: "Web SaaS & Mobile Web",
    },
    heroCaption:
      "Multi-tenant restaurant control center paired with live customer ordering menus",
    heroMedia: {
      type: "image",
      src: "/covers/menumasry.webp",
      alt: "MenuMasry owner dashboard and live restaurant mobile menus",
      caption:
        "Owner dashboard alongside live branded customer menus built on MenuMasry",
      frame: "studio",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "Most local restaurants and cafes rely on printed menus that go outdated every time prices shift, or third-party delivery apps that take up to 25% of every order while owning the customer relationship.",
        "Smaller venues wanted their own fast, branded digital menu and direct ordering flow, without hiring an agency or managing technical hosting.",
      ],
    },
    quote: {
      text: "We lose a huge slice of every order to delivery apps, yet printing new menus every month is just as frustrating.",
      attribution: "Restaurant owner interview during product discovery",
    },
    sections: [
      {
        eyebrow: "THE APPROACH",
        paragraphs: [
          "We designed MenuMasry around one core promise: a restaurant owner should be able to sign up, upload their items, and share a live ordering link or QR code in minutes.",
          "Instead of overwhelming owners with enterprise clutter, every route was separated cleanly into a public marketing portal, instant guest storefronts, a daily owner workspace, and a central platform console.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور منيو مصري",
            "screenshot-2026-11-27-192526.png",
          ),
          alt: "MenuMasry marketing storefront explaining commission-free ordering",
          caption:
            "Public onboarding experience introducing QR menus and direct ordering",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "menumasry.com",
        },
      },
      {
        eyebrow: "GUEST ORDERING",
        paragraphs: [
          "Diners scanning a table QR code or opening a social link land directly on a fast, mobile-first menu tailored to that restaurant's identity, with instant WhatsApp, call, or direct basket checkout.",
          "Categories, best-sellers, and add-ons load smoothly even on crowded mobile networks so guests can place an order in seconds.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور منيو مصري",
            "screenshot-2026-11-27-192731.png",
          ),
          alt: "MenuMasry mobile customer storefront",
          caption:
            "Guest mobile ordering experience with instant category filters and direct checkout",
          frame: "phone",
        },
      },
      {
        eyebrow: "OWNER WORKSPACE",
        paragraphs: [
          "Behind every storefront sits a calm, focused dashboard where restaurant owners track daily revenue, menu visits, order volume, and peak hours at a glance.",
          "Updating a price, pausing a sold-out dish, or adding a seasonal offer reflects on the live menu immediately.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور منيو مصري",
            "Screenshot from 2026-11-27 19-28-54.png",
          ),
          alt: "MenuMasry restaurant owner analytics dashboard",
          caption:
            "Real-time owner dashboard monitoring menu visits, orders, and subscription status",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "app.menumasry.com/dashboard",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "MenuMasry turned what used to be a custom weeks-long project into a repeatable self-serve platform. Venues keep 100% of their direct order margin while managing every branch from one place.",
        "Every storefront inherits fast performance, Arabic-first usability, and live analytics out of the box.",
      ],
      stats: [
        { value: "0%", label: "Commission on direct orders" },
        { value: "5 min", label: "From signup to live QR menu" },
        { value: "4 in 1", label: "Marketing, storefronts, owner & admin portals" },
      ],
    },
  },

  "el-fakharany-pastry": {
    slug: "el-fakharany-pastry",
    accentLight: "#9E1C34",
    accentDark: "#E6687E",
    stageBgLight:
      "linear-gradient(135deg, #f3e4e7 0%, #e7cdd3 52%, #efe0e3 100%)",
    stageBgDark:
      "linear-gradient(135deg, #20090e 0%, #361019 52%, #18060a 100%)",
    leadStatement:
      "A complete ordering and branch management ecosystem connecting web storefronts, mobile apps, call-center staff, and live operations for a high-volume pastry brand.",
    meta: {
      role: "Lead Product & Mobile Engineer",
      audience: "Diners, Cashiers & Management",
      scope: "Web, Mobile App & Operations",
      platforms: "Web, iOS, Android & Admin",
    },
    heroCaption:
      "Unified storefront and mobile ordering built around the El Fakharany brand",
    heroMedia: {
      type: "image",
      src: "/covers/el-fakharany-pastry.webp",
      alt: "El Fakharany Pastry web storefront and mobile app",
      caption:
        "Customer web storefront paired with mobile ordering screens",
      frame: "studio",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "El Fakharany Pastry handles heavy daily traffic across dine-in, takeaway, delivery, and phone orders, especially during weekends and holidays. Managing orders across disconnected channels created bottlenecks between customers, call-center agents, and kitchen teams.",
        "Management needed one reliable ecosystem where customers could browse rich pastry and restaurant menus effortlessly while staff tracked every incoming order in real time.",
      ],
    },
    quote: {
      text: "During rush hours, every second counts. We needed customers, call-center agents, and management looking at the exact same live numbers.",
      attribution: "Operations review with El Fakharany branch leadership",
    },
    sections: [
      {
        eyebrow: "MOBILE EXPERIENCE",
        paragraphs: [
          "We built a dedicated Arabic-first mobile app allowing regular customers to switch seamlessly between the pastry and restaurant menus, customize meals, verify their accounts via instant WhatsApp or SMS codes, and track order progress.",
          "Reordering favorite boxes, saving delivery addresses, and claiming seasonal offers happen in just a few taps.",
        ],
        media: {
          type: "image",
          src: "/covers/el-fakharany-mobile.webp",
          alt: "El Fakharany Pastry mobile app screens showcase",
          caption:
            "End-to-end mobile ordering flow from menu discovery to checkout and loyalty",
          frame: "studio",
        },
      },
      {
        eyebrow: "LIVE OPERATIONS",
        paragraphs: [
          "To power the business behind the scenes, we built a dedicated operations dashboard covering live order dispatch, call-center order entry, menu availability, customer reviews, peak-hour demand, and repeat-customer retention.",
          "Sensitive business figures shown below are lightly blurred to respect client privacy while highlighting the full analytical clarity of the workspace.",
        ],
        media: {
          type: "image",
          src: "/covers/el-fakharany-dashboard.webp",
          alt: "El Fakharany Pastry operations and retention analytics dashboard",
          caption:
            "Executive analytics covering order efficiency, peak-hour load, and customer retention",
          frame: "studio",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "Unifying web ordering, mobile apps, and call-center dispatch eliminated manual handoffs and gave leadership clear visibility into peak hours, order completion rates, and repeat buyers.",
        "The platform now serves thousands of active customers every month across web and mobile.",
      ],
      stats: [
        { value: "3 Channels", label: "Web, mobile app & call center unified" },
        { value: "97%+", label: "Order completion reliability" },
        { value: "Live Sync", label: "Instant updates across menu & branches" },
      ],
    },
  },

  "king-tal": {
    slug: "king-tal",
    accentLight: "#1D4ED8",
    accentDark: "#60A5FA",
    stageBgLight:
      "linear-gradient(135deg, #e4ebf8 0%, #d1dff6 52%, #e1e8f7 100%)",
    stageBgDark:
      "linear-gradient(135deg, #091224 0%, #112244 52%, #070d1b 100%)",
    leadStatement:
      "A unified B2B and retail commerce platform helping aluminum and UPVC workshops order supplies at live tiered pricing while management tracks stock and sales in real time.",
    meta: {
      role: "Lead Full-Stack & Mobile Engineer",
      audience: "Workshops, Contractors & Retailers",
      scope: "Storefront, Mobile App & Admin",
      platforms: "Web, iOS, Android & POS",
    },
    heroCaption:
      "Live executive dashboard paired with King Tal mobile ordering screens",
    heroMedia: {
      type: "image",
      src: "/covers/king-tal.webp",
      alt: "King Tal analytics dashboard and mobile app screens",
      caption:
        "Executive sales workspace alongside the companion King Tal mobile app",
      frame: "studio",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "Hardware and aluminum accessory suppliers deal with hundreds of SKUs and complex pricing tiers that change based on order quantity, separating retail buyers from wholesale workshop accounts.",
        "Taking bulk orders over phone messages led to pricing mistakes, slow quotes, and zero live visibility into remaining warehouse stock.",
      ],
    },
    quote: {
      text: "A contractor ordering 100 pieces expects an instant wholesale price without waiting for someone to check a spreadsheet.",
      attribution: "Discovery session with King Tal management",
    },
    sections: [
      {
        eyebrow: "TIERED STOREFRONT",
        paragraphs: [
          "The web storefront gives contractors and retail buyers a clean, searchable catalog where every product clearly displays retail, wholesale, and bulk-tier pricing as quantities change.",
          "Buyers see exact stock availability and total cost immediately before submitting an order.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور كينج تال",
            "screenshot-2026-11-27-194135.png",
          ),
          alt: "King Tal product page showing live tiered wholesale and retail pricing",
          caption:
            "Automated retail, wholesale, and bulk tier pricing directly on each product page",
          frame: "browser",
          chromeTheme: "light",
          urlLabel: "kingtal.com/product",
        },
      },
      {
        eyebrow: "MOBILE ORDERING",
        paragraphs: [
          "Workshops rarely order from a desk. We delivered a fast companion mobile app so technicians and buyers can reorder hinges, locks, and accessories straight from the job site.",
          "Accounts, saved addresses, order history, and tiered pricing stay synchronized automatically with the web storefront.",
        ],
        media: {
          type: "image",
          src: "/covers/king-tal-mobile.webp",
          alt: "King Tal mobile app screens showcase",
          caption:
            "Mobile workflow covering home discovery, category browsing, tiered product pricing, and account history",
          frame: "studio",
        },
      },
      {
        eyebrow: "INVENTORY & TREASURY",
        paragraphs: [
          "On the operations side, staff manage 400+ industrial SKUs, monitor low-stock alerts, process POS invoices, and review cash-flow summaries from one dark-mode workspace.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور كينج تال",
            "screenshot-2026-11-27-194214.png",
          ),
          alt: "King Tal warehouse inventory control center",
          caption:
            "Central inventory console tracking SKU availability, pricing tiers, and stock movement",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "admin.kingtal.com/inventory",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "King Tal replaced manual quote sheets with transparent, instant tiered ordering across web and mobile. Warehouse staff and sales reps now work from one shared source of truth.",
      ],
      stats: [
        { value: "400+", label: "Industrial SKUs managed live" },
        { value: "3 Tiers", label: "Automated retail, wholesale & bulk pricing" },
        { value: "Web + App", label: "Synchronized buyer & admin ecosystem" },
      ],
    },
  },

  "alorouba-foods": {
    slug: "alorouba-foods",
    accentLight: "#B91C1C",
    accentDark: "#F87171",
    stageBgLight:
      "linear-gradient(135deg, #f5e5e5 0%, #ebd0d0 52%, #f1dede 100%)",
    stageBgDark:
      "linear-gradient(135deg, #210708 0%, #3a0d10 52%, #180506 100%)",
    leadStatement:
      "A direct-to-consumer and wholesale food storefront connecting Egyptian households and merchants directly with factory-packed staples and nationwide delivery.",
    meta: {
      role: "Full-Stack Commerce Engineer",
      audience: "Households & Local Merchants",
      scope: "Storefront, Catalog & Admin",
      platforms: "Desktop & Mobile Web",
    },
    heroCaption:
      "Factory-direct Arabic storefront across desktop and mobile",
    heroMedia: {
      type: "image",
      src: "/covers/alorouba-foods.webp",
      alt: "Alorouba Foods desktop and mobile storefront",
      caption:
        "Alorouba Foods flagship storefront paired with mobile category browsing",
      frame: "studio",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "Alorouba Foods produces everyday essentials like rice, flour, pasta, and sugar, but customers had no direct online storefront to discover product lines, compare pack sizes, or place factory-direct orders.",
        "The brand needed a warm, trustworthy digital flagship that felt immediately familiar to everyday shoppers while supporting fast bulk and retail ordering.",
      ],
    },
    quote: {
      text: "Shoppers recognize our bags on the shelf right away. Our website needed to carry that exact same clarity and trust.",
      attribution: "Brand alignment session with Alorouba Foods",
    },
    sections: [
      {
        eyebrow: "VISUAL CATEGORY FLOW",
        paragraphs: [
          "We structured discovery around crisp, unmistakable product packaging so shoppers can jump directly into rice, flour, pasta, oil, or sugar without digging through text menus.",
          "Promotional bundles and seasonal savings sit directly below categories to make family restocking effortless.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور العروبة فودز",
            "screenshot-2026-11-27-194528.png",
          ),
          alt: "Alorouba Foods interactive product categories shelf",
          caption:
            "Packaging-first category shelf highlighting staple product lines and active offers",
          frame: "browser",
          chromeTheme: "light",
          urlLabel: "aloroubafoods.com/categories",
        },
      },
      {
        eyebrow: "FRICTIONLESS ORDERING",
        paragraphs: [
          "Every product page balances clear pricing, pack weights, customer ratings, and dual ordering paths: standard cart checkout or instant one-tap WhatsApp ordering for buyers who prefer direct confirmation.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور العروبة فودز",
            "screenshot-2026-11-27-194546.png",
          ),
          alt: "Alorouba Foods product detail page",
          caption:
            "Focused product view with cart controls and direct WhatsApp ordering",
          frame: "browser",
          chromeTheme: "light",
          urlLabel: "aloroubafoods.com/product",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "Alorouba Foods gained a fast, search-friendly online flagship backed by a dedicated operations dashboard for updating prices, promotions, blog stories, and incoming orders without touching code.",
      ],
      stats: [
        { value: "Direct", label: "Factory-to-home & merchant ordering" },
        { value: "2 Paths", label: "Online basket & instant WhatsApp checkout" },
        { value: "Full CMS", label: "Self-managed catalog, offers & articles" },
      ],
    },
  },

  "wael-elgendy": {
    slug: "wael-elgendy",
    accentLight: "#9A6E12",
    accentDark: "#E5BA54",
    stageBgLight:
      "linear-gradient(135deg, #efeae0 0%, #e4dbc7 52%, #ebe4d5 100%)",
    stageBgDark:
      "linear-gradient(135deg, #110f0a 0%, #1d180e 52%, #0b0a08 100%)",
    leadStatement:
      "An official public portal and private case-management system enabling citizens to follow parliamentary work, book appointments, and submit formal requests directly.",
    meta: {
      role: "Full-Stack Product Engineer",
      audience: "Constituents & Office Staff",
      scope: "Public Portal & Private CMS",
      platforms: "Desktop & Mobile Web",
    },
    heroCaption:
      "Official parliamentary portal designed for clarity and dignity across desktop and mobile",
    heroMedia: {
      type: "image",
      src: "/covers/wael-elgendy.webp",
      alt: "Wael Elgendy official portal across desktop and mobile",
      caption:
        "Executive dark-and-gold public portal with immediate citizen service shortcuts",
      frame: "studio",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "Citizen requests, appointment bookings, and community updates were scattered across social media comments and paper files, making it hard for residents to track progress or reach the office reliably.",
        "The office needed an official, dignified home where citizens could submit structured requests securely while staff reviewed and exported cases privately.",
      ],
    },
    quote: {
      text: "Every citizen request deserves a clear record, a real follow-up, and complete privacy for personal documents.",
      attribution: "Media and constituent affairs team",
    },
    sections: [
      {
        eyebrow: "PUBLIC RECORD & NEWS",
        paragraphs: [
          "Residents can browse verified parliamentary updates, health and infrastructure initiatives, and official milestones through a clean editorial feed managed directly by the media office.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "النائب وائل الجندي - موقع خاص بالنائب فيه اخباره ومعلومات عنه وداش بورد احترافيه لكن مش هيتم عرضها حفظاً علي امان بيانات المواطنين",
            "Screenshot from 2026-06-12 07-53-33.png",
          ),
          alt: "Wael Elgendy official news and initiatives hub",
          caption:
            "Verified news and community initiatives grid published from the private CMS",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "waelelgendy.com/news",
        },
      },
      {
        eyebrow: "BIOGRAPHY & TRANSPARENCY",
        paragraphs: [
          "A structured timeline introduces the representative's background, public service journey, and constituency focus while keeping appointment booking and formal request submission one click away on every page.",
          "To protect citizen privacy, the internal staff dashboard is kept confidential and never exposed publicly.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "النائب وائل الجندي - موقع خاص بالنائب فيه اخباره ومعلومات عنه وداش بورد احترافيه لكن مش هيتم عرضها حفظاً علي امان بيانات المواطنين",
            "Screenshot from 2026-06-12 07-53-18.png",
          ),
          alt: "Wael Elgendy biography and service timeline",
          caption:
            "Structured public biography and milestone timeline",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "waelelgendy.com/about",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "The portal turned informal inbox messages into organized, trackable citizen cases with instant printable PDF dossiers for official follow-ups, while giving the media team full publishing autonomy.",
      ],
      stats: [
        { value: "24/7", label: "Online appointment & request intake" },
        { value: "1-Click", label: "Printable PDF case dossiers for staff" },
        { value: "Private", label: "Protected citizen data & internal CMS" },
      ],
    },
  },

  "riaza-egypt": {
    slug: "riaza-egypt",
    accentLight: "#0F766E",
    accentDark: "#34D399",
    stageBgLight:
      "linear-gradient(135deg, #e1efec 0%, #cde2dd 52%, #dcebe7 100%)",
    stageBgDark:
      "linear-gradient(135deg, #071420 0%, #0d253a 52%, #06121b 100%)",
    leadStatement:
      "An agricultural commerce platform, mobile app, and full operations ERP helping farmers source authentic crop supplies while management runs inventory, sales, and delivery fleets.",
    meta: {
      role: "Lead Full-Stack & Mobile Engineer",
      audience: "Farmers, Distributors & Fleet Ops",
      scope: "Storefront, Mobile App & ERP",
      platforms: "Web, iOS, Android & ERP",
    },
    heroCaption:
      "Agricultural web storefront paired with the companion Riaza mobile app",
    heroMedia: {
      type: "image",
      src: "/covers/riaza-egypt.webp",
      alt: "Riaza Egypt web storefront and mobile app",
      caption:
        "Riaza Egypt storefront alongside the mobile ordering experience for farmers",
      frame: "studio",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "Farmers and agricultural dealers across governorates struggled to verify authentic fertilizers and crop protection products, locate authorized distributors, and place timely seasonal orders.",
        "Internally, tracking warehouse inventory, multi-stop delivery representatives, and partial payment orders required juggling separate ledgers.",
      ],
    },
    quote: {
      text: "Farmers need to trust that every bottle is 100% genuine and arrives on time before the crop window closes.",
      attribution: "Operations planning with Riaza Egypt",
    },
    sections: [
      {
        eyebrow: "FARMER MOBILE APP",
        paragraphs: [
          "We designed the companion mobile app so growers can browse specialized fertilizers, fungicides, and nutrients directly from the field, filter by category, ask an agricultural engineer over WhatsApp, and find the nearest authorized distributor.",
        ],
        media: {
          type: "image",
          src: "/covers/riaza-egypt-mobile.webp",
          alt: "Riaza Egypt mobile app screens showcase",
          caption:
            "Field-ready mobile app covering home categories, specialized catalogs, product details, and customer accounts",
          frame: "studio",
        },
      },
      {
        eyebrow: "FULL OPERATIONS ERP",
        paragraphs: [
          "Behind the storefront runs a comprehensive ERP workspace handling catalog management, warehouse stock alerts, POS billing, delivery representative tracking, and treasury reports from one unified console.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "شركة رياذا لأسمدة النباتات - موقع تجارة الكترونيه - داش بورد احترافيه جداً لإدارة الطلبات والمخزون والمنادي (يعني نقدر نقول erp)",
            "Screenshot from 2026-06-12 07-52-00.png",
          ),
          alt: "Riaza Egypt ERP catalog and operations dashboard",
          caption:
            "Unified ERP workspace managing categories, stock levels, POS, and delivery fleets",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "erp.riazaegypt.com/catalog",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "Riaza Egypt bridged field buyers and back-office operations under one roof, giving farmers verified crop supplies across Egypt and giving leadership live command over stock, orders, and field reps.",
      ],
      stats: [
        { value: "100%", label: "Verified original agricultural catalog" },
        { value: "End-to-End", label: "Storefront, mobile app, POS & fleet ERP" },
        { value: "Nationwide", label: "Distributor directory & governorate delivery" },
      ],
    },
  },
};

export function getPrimaryProjects(): readonly ProjectItem[] {
  return PROJECTS.filter((p) => p.category === "Production & Client Platforms");
}

export function getCaseStudyBySlug(slug: string): {
  project: ProjectItem;
  study: CaseStudyData;
  nextProject: ProjectItem;
} | null {
  const primaries = getPrimaryProjects();
  const idx = primaries.findIndex((p) => p.id === slug);
  if (idx === -1) return null;

  const project = primaries[idx];
  const study = CASE_STUDIES[project.id];
  if (!study) return null;

  const nextProject = primaries[(idx + 1) % primaries.length];
  return { project, study, nextProject };
}
