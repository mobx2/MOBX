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
      "A self-serve menu and ordering platform for restaurants and local shops: publish a digital menu as soon as you sign up, keep every item up to date, and follow how customers discover it.",
    meta: {
      role: "MOBX Studio",
      audience: "Restaurants & Local Shops",
      scope: "Digital Menus, Orders & Analytics",
      platforms: "Web SaaS & Mobile Web",
    },
    heroCaption:
      "A live digital menu, simple item management, and channel-level menu insights",
    heroMedia: {
      type: "image",
      src: "/covers/menumasry.webp",
      alt: "MenuMasry owner dashboard and live restaurant mobile menus",
      caption:
        "MenuMasry brings menu publishing, customer ordering, and discovery insights together",
      frame: "studio",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "Restaurants and shops can spend thousands printing menus, then face the same cost and hassle whenever prices or items change. Building a custom system or paying for an expensive platform can put a digital menu out of reach.",
        "Orders through delivery apps can also carry commissions of up to 30%. Businesses need a simpler way to publish their own menu, take orders, and understand which channels are bringing customers in.",
      ],
    },
    quote: {
      text: "One menu that stays current, with a clearer view of where customers find it.",
      attribution: "MENUMASRY PRODUCT PRINCIPLE",
    },
    sections: [
      {
        eyebrow: "THE APPROACH",
        paragraphs: [
          "We made the first step direct: once a business creates an account, its menu can be published immediately. Owners can add and manage an unlimited number of items, then share the live menu with customers.",
          "The platform brings menu management, order reception, and channel tracking into one place, giving restaurants and local shops a practical path to digital ordering without the cost of a custom build.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور منيو مصري",
            "screenshot-2026-11-27-192526.png",
          ),
          alt: "MenuMasry marketing storefront explaining commission-free ordering",
          caption:
            "The public site introduces MenuMasry's fast setup and digital menu service",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "menumasry.com",
        },
      },
      {
        eyebrow: "GUEST ORDERING",
        paragraphs: [
          "Customers open the business's live menu from a QR code or a shared link, browse the available items, and place orders through the business's ordering flow.",
          "A single current menu replaces repeated print runs and makes price or item updates available to customers without waiting for new copies to be made.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور منيو مصري",
            "screenshot-2026-11-27-192731.png",
          ),
          alt: "MenuMasry mobile customer storefront",
          caption:
            "Customers can browse the latest menu from a QR code or shared link",
          frame: "phone",
        },
      },
      {
        eyebrow: "OWNER WORKSPACE",
        paragraphs: [
          "Owners manage their menu items and receive orders from the same workspace, keeping day-to-day updates straightforward as prices and availability change.",
          "MenuMasry also tracks visits by discovery channel, including QR codes placed on food packaging, cards, and tables, as well as links opened from Facebook, TikTok, and other social platforms. This helps owners see which channels deserve more attention.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور منيو مصري",
            "Screenshot from 2026-11-27 19-28-54.png",
          ),
          alt: "MenuMasry restaurant owner analytics dashboard",
          caption:
            "Menu visits and QR or social link sources help owners understand customer discovery",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "app.menumasry.com/dashboard",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "MenuMasry gives restaurants and local shops a quicker, more affordable way to put a menu online and keep it current, without commissioning a custom build or repeatedly paying to print new menus.",
        "With ordering and channel insights in one system, businesses can reduce their reliance on delivery apps and focus on the QR placements and social links that bring customers to their menu.",
      ],
      stats: [
        { value: "Instant", label: "Menu publication after signup" },
        { value: "Unlimited", label: "Menu items managed by the business" },
        { value: "QR + Social", label: "Customer discovery channels tracked" },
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
      "A complete digital ecosystem for El Fakharany Pastry, bringing the brand site, online store, menu, mobile app, admin dashboard, and call-center POS together.",
    meta: {
      role: "MOBX Studio",
      audience: "Customers, Call-Center Team & Management",
      scope: "Customer Experience & Business Operations",
      platforms: "Web, Mobile App, Admin & POS",
    },
    heroCaption:
      "One connected system for customer ordering and day-to-day operations",
    heroMedia: {
      type: "image",
      src: getScreenshotUrl(
        "صور الفخراني",
        "screenshot-2026-11-27-193722.png",
      ),
      alt: "El Fakharany Pastry integrated admin dashboard overview",
      caption:
        "The current dashboard at the center of El Fakharany's digital ecosystem",
      frame: "browser",
      chromeTheme: "dark",
      urlLabel: "admin.elfakharanypastry.com",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "El Fakharany Pastry needed more than a single ordering app. The brand needed a joined-up digital experience for customers alongside the tools its team uses to manage the business and receive orders.",
        "The goal was to bring the landing page, online store, menu, mobile app, administration, and call-center ordering into one coherent ecosystem.",
      ],
    },
    quote: {
      text: "One connected experience for customers, with one control room for the team.",
      attribution: "EL FAKHARANY DIGITAL ECOSYSTEM",
    },
    sections: [
      {
        eyebrow: "BRAND LANDING PAGE",
        paragraphs: [
          "MOBX Studio designed and built the brand's landing page to introduce El Fakharany online and lead customers into its ordering experience.",
          "The site brings the pastry and restaurant offer together under one recognizable identity, with clear paths into the available menus and products.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور الفخراني",
            "screenshot-2026-11-27-193103.png",
          ),
          alt: "El Fakharany Pastry landing page introducing the brand and its products",
          caption: "The brand's landing page and route into online ordering",
          frame: "browser",
          chromeTheme: "light",
          urlLabel: "elfakharanypastry.com",
        },
      },
      {
        eyebrow: "WEB STORE & DIGITAL MENU",
        paragraphs: [
          "The online store and digital menu let customers browse the pastry and restaurant offerings from the same branded experience.",
          "The menu is organized around product categories and visual product cards, making it easy to explore what El Fakharany offers and continue to an order.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور الفخراني",
            "Screenshot from 2026-11-27 19-32-17.png",
          ),
          alt: "El Fakharany Pastry online menu with pastry and restaurant categories",
          caption: "The online menu brings product categories and ordering together",
          frame: "browser",
          chromeTheme: "light",
        },
      },
      {
        eyebrow: "MOBILE APP",
        paragraphs: [
          "A companion mobile app extends the El Fakharany ordering experience to customers on the go, as part of the same broader digital ecosystem.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور الفخراني",
            "WhatsApp Image 2026-11-27 at 7.35.41 PM.jpeg",
          ),
          alt: "El Fakharany Pastry mobile app screens",
          caption: "Mobile ordering is connected to the wider El Fakharany system",
          frame: "phone",
        },
      },
      {
        eyebrow: "CENTRAL ADMIN DASHBOARD",
        paragraphs: [
          "A full administration dashboard gives the team control over the ecosystem. It brings together sales and order overviews, menu and product management, customers and reviews, store operations, marketing, and system settings.",
          "The central overview gives the team a quick read on business performance, while the dashboard navigation opens the tools for managing each part of the operation.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور الفخراني",
            "screenshot-2026-11-27-193830.png",
          ),
          alt: "El Fakharany Pastry central dashboard with sales and operations navigation",
          caption:
            "A single dashboard for monitoring and managing the wider business system",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "admin.elfakharanypastry.com",
        },
      },
      {
        eyebrow: "CALL-CENTER POS",
        paragraphs: [
          "For orders placed by phone, the call-center team uses a dedicated POS to receive orders. This gives phone ordering a purpose-built place within the same ecosystem as the public website, menu, mobile app, and admin dashboard.",
          "Together, these tools cover both sides of the service: how customers discover and order from El Fakharany, and how the team manages the business behind it.",
        ],
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "MOBX Studio delivered a complete system rather than a standalone app: the customer-facing web and mobile experience, a full admin dashboard, and a dedicated call-center POS.",
        "El Fakharany's team can manage the ecosystem from one central dashboard while customers reach the brand through the channel that suits them.",
      ],
      stats: [
        { value: "4", label: "Customer touchpoints: landing page, store, menu & app" },
        { value: "1", label: "Full admin dashboard for the ecosystem" },
        { value: "POS", label: "Dedicated call-center order intake" },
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
      "A B2B and B2C commerce platform where every product has its own quantity-based pricing tiers, giving each buyer the right price as their order grows.",
    meta: {
      role: "MOBX Studio",
      audience: "B2B & B2C Buyers",
      scope: "Commerce, Pricing & Operations",
      platforms: "Web, Mobile & Admin",
    },
    heroCaption:
      "Product-specific volume pricing connected to a complete commerce operation",
    heroMedia: {
      type: "image",
      src: getScreenshotUrl(
        "صور كينج تال",
        "screenshot-2026-11-27-194159-financial-blur.png",
      ),
      alt: "King Tal business dashboard with sales and performance analytics",
      caption:
        "The operations dashboard tracks sales, stock, and business performance",
      frame: "browser",
      chromeTheme: "dark",
      urlLabel: "admin.kingtal.com",
    },
    problem: {
      eyebrow: "THE PROBLEM",
      paragraphs: [
        "King Tal serves both individual buyers and businesses that purchase in larger quantities. A single fixed price cannot reflect how the right price changes with the quantity of each product.",
        "The buying experience needed to make quantity-based pricing clear for customers while giving the team one place to manage sales, inventory, customers, and delivery operations.",
      ],
    },
    quote: {
      text: "The quantity sets the price tier, product by product.",
      attribution: "KING TAL PRICING MODEL",
    },
    sections: [
      {
        eyebrow: "PRODUCT-SPECIFIC VOLUME PRICING",
        paragraphs: [
          "King Tal supports both B2B and B2C buyers. Customers can choose the quantity they need, and the price tier is determined by the quantity of that specific product.",
          "Each product can have its own quantity breaks: a larger order can move from retail to wholesale pricing, with further discounts at higher quantities. This keeps bulk pricing flexible instead of forcing one set of tiers across the whole catalog.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور كينج تال",
            "screenshot-2026-11-27-194135.png",
          ),
          alt: "King Tal product page with quantity selection and product pricing",
          caption:
            "Customers choose a quantity and see that product's price tier",
          frame: "browser",
          chromeTheme: "light",
          urlLabel: "kingtal.com/product",
        },
      },
      {
        eyebrow: "WEB & MOBILE SHOPPING",
        paragraphs: [
          "The storefront and companion mobile app let buyers browse the catalog and place orders through the channel that works for them.",
          "The same product-based quantity pricing supports smaller individual purchases and larger business orders across the shopping experience.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور كينج تال",
            "WhatsApp Image 2026-11-27 at 7.44.23 PM (1).jpeg",
          ),
          alt: "King Tal mobile app screens showcase",
          caption:
            "The King Tal mobile storefront brings the catalog to buyers on the go",
          frame: "phone",
        },
      },
      {
        eyebrow: "ONE OPERATIONS DASHBOARD",
        paragraphs: [
          "The admin dashboard brings catalog and inventory tools together with order preparation, stock alerts, sales, coupons, customer accounts and balances, delivery zones and representatives, treasury, and expenses.",
          "The wider workspace also includes employee management, permissions, activity logs, notifications, goals, and system settings, giving the team a central place to run day-to-day operations.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور كينج تال",
            "screenshot-2026-11-27-194214.png",
          ),
          alt: "King Tal dashboard for inventory and business operations",
          caption:
            "The admin workspace connects inventory and operational tools",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "admin.kingtal.com",
        },
      },
      {
        eyebrow: "SALES MOMENTUM",
        paragraphs: [
          "With the commerce experience and quantity-based pricing in place, King Tal surpassed 200,000 in sales in less than a month.",
        ],
        media: {
          type: "image",
          src: getScreenshotUrl(
            "صور كينج تال",
            "screenshot-2026-11-27-194237-financial-blur.png",
          ),
          alt: "King Tal sales and financial dashboard",
          caption: "Sales and financial activity in the King Tal admin dashboard",
          frame: "browser",
          chromeTheme: "dark",
          urlLabel: "admin.kingtal.com/sales",
        },
      },
    ],
    impact: {
      eyebrow: "THE IMPACT",
      paragraphs: [
        "King Tal gives B2B and B2C buyers the freedom to order the quantity they need, with pricing tiers configured separately for each product.",
        "The platform surpassed 200,000 in sales in less than a month, with the catalog, sales, customer, inventory, delivery, and finance tools managed through one operations dashboard.",
      ],
      stats: [
        { value: "B2B + B2C", label: "One platform for business and retail buyers" },
        { value: "Per Product", label: "Flexible quantity-based price tiers" },
        { value: "200K+", label: "Sales in less than one month" },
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
      role: "MOBX Studio",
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
      role: "MOBX Studio",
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
      role: "MOBX Studio",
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
