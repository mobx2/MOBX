import fs from "node:fs";
import path from "node:path";
import {
  assert,
  attachPageDiagnostics,
  ensureScreenshotDir,
  EXPECTED_WEB3FORMS_KEY,
  locateProjectCard,
  measureContrastAndLuminance,
  REPO_ROOT,
  runGit,
  scrollEntirePage,
  waitForImagesLoaded,
  WEB3FORMS_URL,
} from "./helpers.mjs";

const EXPECTED_SCREENSHOT_DIRS = [
  {
    name: "Elfakharany Pastry - laning page - smart menu - Food deleviry web app - profisinal dashboard",
    count: 13,
  },
  {
    name: "النسخه الاساسيه من موقع ستارت لاندينج بيج تعريفي لشركة تسويق الكتروني",
    count: 5,
  },
  {
    name: "النائب وائل الجندي - موقع خاص بالنائب فيه اخباره ومعلومات عنه وداش بورد احترافيه لكن مش هيتم عرضها حفظاً علي امان بيانات المواطنين",
    count: 6,
  },
  {
    name: "شركة رياذا لأسمدة النباتات - موقع تجارة الكترونيه - داش بورد احترافيه جداً لإدارة الطلبات والمخزون والمنادي (يعني نقدر نقول erp)",
    count: 10,
  },
  {
    name: "MVP منصة تعليميه للطالب والمعلم ادارة محتوي ادارة اشتراكات ادارة جلسات الطلبه علي مستوي عالي من الحمايه",
    count: 5,
  },
  {
    name: "انيميتد لاندينج بيج لشركة ستارت",
    count: 4,
  },
  {
    name: "موقع ريمونتادات ستور للتجارة الالكترونيه",
    count: 5,
  },
  {
    name: "projects",
    count: 19,
  },
];

const LEGACY_REMOVED_FILES = [
  "public/gta3.mp3",
  "public/gta4.mp3",
  "public/theme.mp3",
  "public/gta-sa-menu.mp3",
  "public/justsomesounds-click-sound-432501.mp3",
  "public/loading1.png",
  "public/loading1bg.png",
  "public/loader2.png",
  "public/loader2bg.png",
  "public/loader3.png",
  "public/loader3bg.png",
  "public/5d0g3g.png",
  "public/fg2.png",
  "public/fg3.png",
  "public/lcpd_hd_logo_by_interglobalfilms_d4eq983-375w-2x.png",
  "public/lcpd-liberty-city-police-logo-png_seeklogo-82670.png",
  "public/pngfind.com-gta-png-2851262.png",
  "public/fonts",
  "beckett.zip",
  "gtafont.zip",
  "gtasafont.zip",
  "fix_flip.py",
  "replace_lcpd.py",
  "update_mission_list.py",
  "update_mission_list2.py",
];

const SKILL_GROUPS = [
  {
    title: "Front-End & UI",
    items: [
      "JavaScript (ES6+)",
      "TypeScript",
      "React",
      "Next.js (App Router, SSR, Server Actions)",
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

const CERTIFICATES = [
  { title: "MTA: React JS", issuer: "MaharaTech (ITI)" },
  {
    title: "JavaScript Algorithms and Data Structures",
    issuer: "freeCodeCamp",
  },
  { title: "Introduction to Linux", issuer: "The Linux Foundation" },
  {
    title: "MTA: Introduction to Programming Using JavaScript",
    issuer: "MaharaTech (ITI)",
  },
  { title: "Responsive Web Design", issuer: "freeCodeCamp" },
];

const ALL_11_PROJECTS = [
  { label: "MenuMasry", hasScreenshots: false },
  {
    label: "El Fakharany Pastry",
    hasScreenshots: true,
    liveUrl: "http://elfakharanypastry.com/",
  },
  { label: "King Tal", hasScreenshots: false },
  { label: "Alorouba Foods", hasScreenshots: false },
  {
    label: "Wael Elgendy",
    hasScreenshots: true,
    liveUrl: "https://waelelgendy.com/",
  },
  {
    label: "Riaza Egypt",
    hasScreenshots: true,
    liveUrl: "https://reyaza.startagency.net/",
  },
  { label: "Remontada Store", hasScreenshots: true },
  {
    label: "Start Agency (Main)",
    titleRegex: "Start Agency",
    excludeRegex: "Experimental",
    hasScreenshots: true,
    liveUrl: "https://www.startagency.net/",
  },
  {
    label: "Educational Platform MVP",
    hasScreenshots: true,
    liveUrl: "https://platform-v110.vercel.app",
  },
  {
    label: "Start Agency (Experimental)",
    titleRegex: "Start Agency.*Experimental",
    hasScreenshots: true,
    liveUrl: "https://start-agency-v1-1at1.vercel.app/",
  },
  {
    label: "ePark Landing Page",
    hasScreenshots: false,
    liveUrl: "https://eparkeg.startagency.net/",
  },
];

const SCREENSHOT_PROJECTS = ALL_11_PROJECTS.filter((p) => p.hasScreenshots);
const TEXT_ONLY_PROJECTS = ALL_11_PROJECTS.filter((p) => !p.hasScreenshots);

export async function runAllTiers({ browser, baseUrl, testCase }) {
  const captureScreenshots = process.env.CAPTURE_SCREENSHOTS !== "0";
  const screenshotDir = captureScreenshots ? ensureScreenshotDir() : null;

  // =========================================================================
  // TIER 1: Feature Coverage (F1–F10)
  // =========================================================================
  console.log("\n=== Tier 1: Feature Coverage ===");

  await testCase("Tier 1", "T1.1", "Git branch preservation & hygiene (F1)", async () => {
    const activeBranch = runGit(["branch", "--show-current"]);
    assert(activeBranch === "main", `Expected active branch 'main', got '${activeBranch}'`);

    const branches = runGit(["branch", "--list", "animated"]);
    assert(branches.includes("animated"), "Local branch 'animated' does not exist");

    const animatedSha = runGit(["rev-parse", "animated"]);
    assert(
      animatedSha === "91d2cb6d71c4d02faff97e7de8aeb0068f7b2333",
      `Expected 'animated' at 91d2cb6d71c4d02faff97e7de8aeb0068f7b2333, got ${animatedSha}`
    );

    const gitignore = fs.readFileSync(path.join(REPO_ROOT, ".gitignore"), "utf8");
    assert(
      gitignore.split(/\r?\n/).some((line) => line.trim().startsWith(".agents")),
      "'.gitignore' must ignore '.agents/'"
    );

    let originSha = "unknown";
    try {
      originSha = runGit(["rev-parse", "origin/main"]);
      assert(
        originSha === "91d2cb6d71c4d02faff97e7de8aeb0068f7b2333",
        `origin/main moved to ${originSha}; expected no remote push from 91d2cb6`
      );
    } catch {
      // Ignore if origin/main ref is absent in offline environment
    }

    if (process.env.E2E_REQUIRE_CLEAN_GIT === "1") {
      const status = runGit(["status", "--porcelain"]);
      assert(status === "", `Expected clean git working tree, got:\n${status}`);
    }

    return `main active, animated=${animatedSha.slice(0, 7)}, origin/main=${originSha.slice(0, 7)}`;
  });

  await testCase("Tier 1", "T1.2", "Legacy GTA cleanup & public asset preservation (F2)", async () => {
    const stillPresent = LEGACY_REMOVED_FILES.filter((rel) =>
      fs.existsSync(path.join(REPO_ROOT, rel))
    );
    assert(
      stillPresent.length === 0,
      `Legacy files/dirs still present on main: ${stillPresent.join(", ")}`
    );

    const pkg = JSON.parse(
      fs.readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")
    );
    const allDeps = {
      ...(pkg.dependencies || {}),
      ...(pkg.devDependencies || {}),
    };
    for (const banned of ["gsap", "@gsap/react", "lenis"]) {
      assert(!allDeps[banned], `Banned legacy dependency '${banned}' still in package.json`);
    }

    const portraitPath = path.join(REPO_ROOT, "public", "ibraheem.png");
    assert(fs.existsSync(portraitPath), "public/ibraheem.png is missing");
    assert(fs.statSync(portraitPath).size > 1000, "public/ibraheem.png is unexpectedly small");

    let totalPreserved = 0;
    for (const dirInfo of EXPECTED_SCREENSHOT_DIRS) {
      const dirPath = path.join(REPO_ROOT, "public", dirInfo.name);
      assert(fs.existsSync(dirPath), `Preserved screenshot dir missing: public/${dirInfo.name}`);
      const files = fs.readdirSync(dirPath).filter((f) => !f.startsWith("."));
      assert(
        files.length === dirInfo.count,
        `Expected ${dirInfo.count} files in public/${dirInfo.name}, found ${files.length}`
      );
      totalPreserved += files.length;
    }

    return `8 dirs (${totalPreserved} screenshots) + ibraheem.png preserved; 0 legacy bloat`;
  });

  // Shared desktop context for Tier 1 DOM & Tier 2/3 checks
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await desktopContext.newPage();
  const diag = attachPageDiagnostics(page);

  let initialLoadMs = 0;
  let initialImageRequests = [];

  try {
    await testCase("Tier 1", "T1.3", "Live HTTP 200 on /, clean metadata, zero runtime/network errors (F3)", async () => {
      const navStart = Date.now();
      const response = await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
      assert(response !== null, "Navigation returned null response");
      assert(response.status() === 200, `Expected HTTP 200 on /, got ${response.status()}`);

      const h1 = page.getByRole("heading", { level: 1 });
      await h1.waitFor({ state: "visible", timeout: 1500 });
      initialLoadMs = Date.now() - navStart;

      await page.waitForLoadState("networkidle").catch(() => {});
      initialImageRequests = [...diag.imageResponses];

      const meta = await page.evaluate(() => ({
        lang: document.documentElement.lang,
        title: document.title,
        iconHrefs: Array.from(document.querySelectorAll('link[rel*="icon"]')).map((l) =>
          l.getAttribute("href")
        ),
        ogImages: Array.from(
          document.querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')
        ).map((m) => m.getAttribute("content")),
      }));

      assert(meta.lang === "en", `Expected <html lang="en">, got '${meta.lang}'`);
      assert(
        /Ibraheem|MOBX/i.test(meta.title),
        `Expected title to reference Ibraheem or MOBX, got '${meta.title}'`
      );
      for (const href of [...meta.iconHrefs, ...meta.ogImages]) {
        assert(
          !href || !href.includes("loading1.png"),
          `Legacy /loading1.png reference found in <head>: ${href}`
        );
      }

      diag.assertClean("Initial desktop load");
      return `HTTP 200, h1 visible in ${initialLoadMs}ms, 0 console/page/network errors`;
    });

    await testCase("Tier 1", "T1.4", "Identity, Hero summary, Nav, and /ibraheem.png portrait (F4)", async () => {
      const h1Count = await page.getByRole("heading", { level: 1 }).count();
      assert(h1Count === 1, `Expected exactly 1 <h1>, found ${h1Count}`);

      const bodyText = await page.evaluate(() => document.body.innerText);
      const requiredTokens = [
        "Ibraheem Shaheen",
        "MOBX",
        "mobx.site",
        "Front-End Developer",
        "Aga, Dakahlia, Egypt",
        "React, Next.js, and TypeScript",
        "multi-tenant SaaS platforms",
        "custom admin dashboards",
        "Supabase backends",
        "AI tools to ship supporting mobile and backend features end to end",
      ];
      for (const token of requiredTokens) {
        assert(
          bodyText.toLowerCase().includes(token.toLowerCase()),
          `Missing required identity/summary text: "${token}"`
        );
      }
      assert(
        /e-?commerce storefronts/i.test(bodyText),
        'Missing "ecommerce storefronts" in summary'
      );

      const headerNav = page.locator("header, nav").first();
      assert(await headerNav.isVisible(), "Top navigation/header is not visible");

      const portrait = page.locator('img[src*="ibraheem.png"]').first();
      await portrait.scrollIntoViewIfNeeded();
      await waitForImagesLoaded(page);
      assert(await portrait.isVisible(), "/ibraheem.png is not visible");
      const portraitDims = await portrait.evaluate((img) => ({
        complete: img.complete,
        naturalWidth: img.naturalWidth,
        naturalHeight: img.naturalHeight,
      }));
      assert(
        portraitDims.complete && portraitDims.naturalWidth > 0,
        `/ibraheem.png failed to load: ${JSON.stringify(portraitDims)}`
      );

      return `/ibraheem.png loaded (${portraitDims.naturalWidth}x${portraitDims.naturalHeight})`;
    });

    await testCase("Tier 1", "T1.5", "Experience, Education & all 5 Certificates rendered (F5)", async () => {
      const bodyText = await page.evaluate(() => document.body.innerText);

      assert(bodyText.includes("Start Agency"), "Missing Start Agency in Experience");
      assert(bodyText.includes("Full-Stack Developer"), "Missing Full-Stack Developer role");
      assert(
        /Aug 2025\s*[–-]\s*Present/i.test(bodyText),
        'Missing "Aug 2025 – Present" period'
      );
      assert(
        bodyText.includes("Cloudflare R2") && bodyText.includes("TanStack Query"),
        "Missing Start Agency first highlight technologies"
      );
      assert(
        /RTL\/LTR/i.test(bodyText) && /AI-assisted mobile\/backend/i.test(bodyText),
        "Missing Start Agency second highlight details"
      );

      assert(bodyText.includes("Mansoura University"), "Missing Mansoura University");
      assert(
        bodyText.includes("B.A. Candidate, Faculty of Specific Education"),
        "Missing Mansoura University degree text"
      );
      assert(
        /Sep 2022\s*[–-]\s*Expected 2026/i.test(bodyText),
        'Missing "Sep 2022 – Expected 2026"'
      );

      for (const cert of CERTIFICATES) {
        assert(bodyText.includes(cert.title), `Missing certificate title: "${cert.title}"`);
        assert(bodyText.includes(cert.issuer), `Missing certificate issuer: "${cert.issuer}"`);
      }

      return "Start Agency, Mansoura University, and all 5 certificates verified";
    });

    await testCase("Tier 1", "T1.6", "All 3 Technical Skills groups & 25 skills rendered (F6)", async () => {
      const bodyText = await page.evaluate(() => document.body.innerText);
      let skillCount = 0;
      for (const group of SKILL_GROUPS) {
        assert(bodyText.includes(group.title), `Missing skill group heading: "${group.title}"`);
        for (const item of group.items) {
          assert(bodyText.includes(item), `Missing skill "${item}" under "${group.title}"`);
          skillCount += 1;
        }
      }
      return `3 groups and ${skillCount} technical skills verified`;
    });

    await testCase("Tier 1", "T1.7", "All 11 Projects visible, 7 live URLs valid, zero href='#' (F7)", async () => {
      for (const proj of ALL_11_PROJECTS) {
        const titleRegex = proj.titleRegex || proj.label;
        const card = await locateProjectCard(page, titleRegex, proj.excludeRegex || null);
        assert(card !== null, `Project "${proj.label}" not found in Projects section`);
        const isVisible = await card.isVisible();
        assert(isVisible, `Project "${proj.label}" card is not visible`);

        if (proj.liveUrl) {
          const normalizedExpected = proj.liveUrl.replace(/\/$/, "");
          const hasMatchingLink = await card.evaluate((el, expected) => {
            const links = Array.from(el.querySelectorAll("a[href]"));
            return links.some((a) =>
              (a.getAttribute("href") || "").replace(/\/$/, "").includes(expected)
            );
          }, normalizedExpected);
          assert(
            hasMatchingLink,
            `Project "${proj.label}" missing expected live link containing "${proj.liveUrl}"`
          );
        }
        await card.dispose();
      }

      const deadHashLinks = await page.evaluate(() =>
        Array.from(document.querySelectorAll("a"))
          .filter((a) => (a.getAttribute("href") || "").trim() === "#")
          .map((a) => (a.textContent || "").trim())
      );
      assert(
        deadHashLinks.length === 0,
        `Found dead href="#" links: ${JSON.stringify(deadHashLinks)}`
      );

      return "All 11 projects visible, 7 live links valid, 0 dead '#' links";
    });

    await testCase("Tier 1", "T1.8", "Updated Contact channels & zero legacy email/phone typos (F9)", async () => {
      const htmlAndText = await page.evaluate(() => ({
        text: document.body.innerText,
        html: document.body.innerHTML,
      }));

      assert(
        !htmlAndText.html.includes("ibraheemshaheeh54"),
        "Legacy email typo 'ibraheemshaheeh54' still present in DOM"
      );
      assert(
        !htmlAndText.html.includes("201515705914"),
        "Legacy phone '201515705914' still present in DOM"
      );

      assert(
        htmlAndText.text.includes("ibraheemshaheen54@gmail.com"),
        "Missing email text ibraheemshaheen54@gmail.com"
      );
      assert(
        htmlAndText.text.includes("+20 102 965 4794"),
        "Missing phone text +20 102 965 4794"
      );

      const expectedLinks = [
        "mailto:ibraheemshaheen54@gmail.com",
        "tel:+201029654794",
        "https://github.com/mobx2",
        "https://www.linkedin.com/in/ibraheemshaheen/",
      ];
      for (const hrefTarget of expectedLinks) {
        const count = await page.locator(`a[href*="${hrefTarget}"]`).count();
        assert(count > 0, `Missing contact link matching "${hrefTarget}"`);
      }

      return "Email, phone, GitHub, and LinkedIn links verified; legacy typos absent";
    });

    // =========================================================================
    // TIER 2: Boundary & Corner Cases
    // =========================================================================
    console.log("\n=== Tier 2: Boundary & Corner Cases ===");

    await testCase("Tier 2", "T2.1", "Single-mode dark theme only (no theme toggle, dark canvas)", async () => {
      const toggleCandidates = await page.evaluate(() => {
        const controls = Array.from(
          document.querySelectorAll("button, [role='switch'], [role='button']")
        );
        return controls
          .map((el) => ({
            text: (el.textContent || "").trim(),
            ariaLabel: el.getAttribute("aria-label") || "",
          }))
          .filter((c) =>
            /\b(light|dark|theme|mode|sun|moon)\b/i.test(`${c.text} ${c.ariaLabel}`)
          );
      });
      assert(
        toggleCandidates.length === 0,
        `Found forbidden light/dark theme toggle controls: ${JSON.stringify(toggleCandidates)}`
      );

      const themeCheck = await measureContrastAndLuminance(page);
      assert(
        themeCheck.bodyLuminance < 0.1,
        `Expected dark background luminance < 0.1, got ${themeCheck.bodyLuminance}`
      );
      assert(
        themeCheck.colorScheme.includes("dark"),
        `Expected CSS color-scheme to include 'dark', got '${themeCheck.colorScheme}'`
      );

      return `colorScheme='${themeCheck.colorScheme}', bodyLuminance=${themeCheck.bodyLuminance}, 0 theme toggles`;
    });

    await testCase("Tier 2", "T2.2", "Instant initial render (no BootLoader delay or blocking overlay)", async () => {
      assert(
        initialLoadMs < 1500,
        `Initial load to visible <h1> took ${initialLoadMs}ms (expected < 1500ms)`
      );

      const blockingOverlay = await page.evaluate(() => {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const fixedEls = Array.from(document.querySelectorAll("*")).filter((el) => {
          const st = getComputedStyle(el);
          if (st.position !== "fixed" || st.display === "none" || st.visibility === "hidden") {
            return false;
          }
          const rect = el.getBoundingClientRect();
          return rect.width >= vw * 0.9 && rect.height >= vh * 0.9 && parseFloat(st.opacity) > 0.1;
        });
        return fixedEls.map((el) => ({
          tag: el.tagName,
          text: (el.textContent || "").trim().slice(0, 80),
        }));
      });
      assert(
        blockingOverlay.length === 0,
        `Detected fullscreen fixed blocking overlay on initial load: ${JSON.stringify(blockingOverlay)}`
      );

      return `<h1> visible in ${initialLoadMs}ms, 0 fullscreen overlays`;
    });

    await testCase("Tier 2", "T2.3", "Lazy-loading of off-screen/gallery screenshots on initial paint", async () => {
      const lazyStats = await page.evaluate(() => {
        const imgs = Array.from(document.querySelectorAll("img"));
        const projectImgs = imgs.filter(
          (img) => !(img.getAttribute("src") || "").includes("ibraheem.png")
        );
        const nonLazy = projectImgs
          .filter((img) => img.getAttribute("loading") !== "lazy")
          .map((img) => img.getAttribute("src"));
        return {
          totalImgsOnPage: imgs.length,
          projectImgsCount: projectImgs.length,
          nonLazy,
        };
      });

      assert(
        lazyStats.nonLazy.length === 0,
        `Project images missing loading="lazy": ${JSON.stringify(lazyStats.nonLazy)}`
      );

      // Count project screenshots actually fetched on initial paint at 1440x900 before scrolling
      const fetchedScreenshots = initialImageRequests.filter(
        (r) => !r.url.includes("ibraheem.png") && !r.url.includes("favicon") && !r.url.includes("opengraph")
      );
      assert(
        fetchedScreenshots.length < 15,
        `Too many project screenshots (${fetchedScreenshots.length}) fetched eagerly on initial paint (expected < 15 of 48)`
      );

      return `${fetchedScreenshots.length} project image(s) fetched on initial paint; ${lazyStats.projectImgsCount} lazy-configured`;
    });

    await testCase("Tier 2", "T2.4", "Text-only projects clean & zero broken images after full scroll", async () => {
      await scrollEntirePage(page);
      await waitForImagesLoaded(page);

      for (const proj of TEXT_ONLY_PROJECTS) {
        const card = await locateProjectCard(page, proj.label);
        assert(card !== null, `Text-only project "${proj.label}" not found`);
        const details = await card.evaluate((el) => ({
          imgCount: el.querySelectorAll("img").length,
          galleryBtns: Array.from(el.querySelectorAll("button")).map((b) =>
            (b.textContent || b.getAttribute("aria-label") || "").trim()
          ),
        }));
        await card.dispose();

        assert(
          details.imgCount === 0,
          `Text-only project "${proj.label}" unexpectedly contains ${details.imgCount} <img> element(s)`
        );
        assert(
          details.galleryBtns.length === 0,
          `Text-only project "${proj.label}" unexpectedly has gallery button(s): ${JSON.stringify(details.galleryBtns)}`
        );
      }

      const brokenImgs = await page.evaluate(() =>
        Array.from(document.querySelectorAll("img"))
          .filter((img) => img.naturalWidth === 0)
          .map((img) => img.getAttribute("src"))
      );
      assert(
        brokenImgs.length === 0,
        `Broken <img> elements found (naturalWidth === 0): ${JSON.stringify(brokenImgs)}`
      );

      diag.assertClean("Full page scroll image verification");
      return "4 text-only projects have 0 images/placeholders; 0 broken images on page";
    });

    await testCase("Tier 2", "T2.5", "Web3Forms validation boundaries & HTTP 500 input preservation", async () => {
      let interceptedCalls = 0;
      let mockMode = "reject-if-called";

      await page.route(WEB3FORMS_URL, async (route) => {
        interceptedCalls += 1;
        if (mockMode === "server-500") {
          await route.fulfill({
            status: 500,
            contentType: "application/json",
            body: JSON.stringify({ success: false, message: "Internal Server Error" }),
          });
          return;
        }
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true }),
        });
      });

      const nameInput = page.getByLabel(/name/i).first();
      const emailInput = page.getByLabel(/email/i).first();
      const messageInput = page.getByLabel(/message/i).first();
      const submitBtn = page.getByRole("button", { name: /send|submit/i }).first();

      await submitBtn.scrollIntoViewIfNeeded();

      // 1) Empty submission
      await nameInput.fill("");
      await emailInput.fill("");
      await messageInput.fill("");
      await submitBtn.click();
      await page.waitForTimeout(150);
      assert(
        interceptedCalls === 0,
        `Empty form should not submit to Web3Forms (got ${interceptedCalls} calls)`
      );
      const emptyInvalidCount = await page.locator('[aria-invalid="true"]').count();
      const nativeEmptyInvalid = await page.evaluate(() =>
        Array.from(document.querySelectorAll("form input, form textarea")).some(
          (el) => !el.checkValidity()
        )
      );
      assert(
        emptyInvalidCount > 0 || nativeEmptyInvalid,
        "Empty form submit did not mark any fields invalid (aria-invalid or validity)"
      );

      // 2) Invalid email
      await nameInput.fill("Reviewer Name");
      await emailInput.fill("not-an-email");
      await messageInput.fill("Checking invalid email validation boundary.");
      await submitBtn.click();
      await page.waitForTimeout(150);
      assert(
        interceptedCalls === 0,
        `Invalid email should block Web3Forms submission (got ${interceptedCalls} calls)`
      );
      const emailInvalid =
        (await emailInput.getAttribute("aria-invalid")) === "true" ||
        (await emailInput.evaluate((el) => !el.checkValidity()));
      assert(emailInvalid, "Email field was not marked invalid for 'not-an-email'");

      // 3) Empty and short message
      await emailInput.fill("reviewer@example.com");
      await messageInput.fill("");
      await submitBtn.click();
      await page.waitForTimeout(150);
      assert(interceptedCalls === 0, "Empty message should block submission");

      await messageInput.fill("Hi");
      await submitBtn.click();
      await page.waitForTimeout(150);
      assert(interceptedCalls === 0, "Short 2-char message 'Hi' should block submission");

      // 4) Simulated HTTP 500 error recovery & input preservation
      const testName = "Boundary Test User";
      const testEmail = "boundary@example.com";
      const testMsg = "Verifying error alert and input preservation on HTTP 500.";
      mockMode = "server-500";
      diag.setAllowWeb3FormsError(true);

      await nameInput.fill(testName);
      await emailInput.fill(testEmail);
      await messageInput.fill(testMsg);
      await submitBtn.click();

      await page.waitForFunction(
        () => {
          const regions = Array.from(
            document.querySelectorAll('[role="alert"], [aria-live]')
          );
          return regions.some((r) =>
            /error|couldn't|failed|try again|wrong/i.test(r.textContent || "")
          );
        },
        null,
        { timeout: 5000 }
      );

      assert(interceptedCalls === 1, `Expected 1 mocked 500 call, got ${interceptedCalls}`);
      assert((await nameInput.inputValue()) === testName, "Name input was cleared after 500 error");
      assert((await emailInput.inputValue()) === testEmail, "Email input was cleared after 500 error");
      assert((await messageInput.inputValue()) === testMsg, "Message input was cleared after 500 error");

      diag.setAllowWeb3FormsError(false);
      await page.unroute(WEB3FORMS_URL);
      return "Empty, bad email, short message blocked; HTTP 500 preserved inputs + alerted";
    });

    // =========================================================================
    // TIER 3: Cross-Feature Combinations
    // =========================================================================
    console.log("\n=== Tier 3: Cross-Feature Combinations ===");

    await testCase("Tier 3", "T3.1", "Interactive screenshot gallery modal across all 7 screenshot projects (incl. Arabic dirs)", async () => {
      let modalsTested = 0;

      for (let idx = 0; idx < SCREENSHOT_PROJECTS.length; idx++) {
        const proj = SCREENSHOT_PROJECTS[idx];
        const card = await locateProjectCard(
          page,
          proj.titleRegex || proj.label,
          proj.excludeRegex || null
        );
        assert(card !== null, `Could not locate project card for "${proj.label}"`);

        const buttons = await card.$$("button");
        assert(buttons.length > 0, `No gallery trigger <button> found in "${proj.label}"`);

        let trigger = buttons[0];
        for (const btn of buttons) {
          const info = await btn.evaluate((b) => ({
            text: `${b.textContent || ""} ${b.getAttribute("aria-label") || ""}`,
            hasImg: Boolean(b.querySelector("img")),
          }));
          if (
            info.hasImg ||
            /gallery|screenshot|preview|view|image|\(\d+\)|\d+/i.test(info.text)
          ) {
            trigger = btn;
            break;
          }
        }

        await trigger.scrollIntoViewIfNeeded();
        await trigger.click();

        const dialog = page.locator('[role="dialog"]').first();
        await dialog.waitFor({ state: "visible", timeout: 5000 });

        const dialogTitle = await dialog
          .locator("h1, h2, h3, [role='heading']")
          .first()
          .innerText()
          .catch(() => "");
        assert(
          dialogTitle.toLowerCase().includes(
            proj.label.replace(/\s*\(.*\)/, "").toLowerCase()
          ),
          `Dialog title "${dialogTitle}" does not match project "${proj.label}"`
        );

        // Helper to inspect the main active screenshot inside the dialog
        const getActiveStageImg = async () => {
          await page.waitForFunction(
            () => {
              const dlg = document.querySelector('[role="dialog"]');
              if (!dlg) return false;
              const imgs = Array.from(dlg.querySelectorAll("img"));
              if (imgs.length === 0) return false;
              // Prefer largest rendered image or first image in dialog
              const sorted = [...imgs].sort(
                (a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width
              );
              const main = sorted[0];
              return main && main.complete && main.naturalWidth > 0;
            },
            null,
            { timeout: 8000 }
          );
          return dialog.evaluate((dlg) => {
            const imgs = Array.from(dlg.querySelectorAll("img")).sort(
              (a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width
            );
            const main = imgs[0];
            return {
              src: main ? main.getAttribute("src") : "",
              naturalWidth: main ? main.naturalWidth : 0,
              text: dlg.innerText,
            };
          });
        };

        const state1 = await getActiveStageImg();
        assert(
          state1.naturalWidth > 0,
          `Project "${proj.label}" initial modal image failed to load`
        );

        if (captureScreenshots && idx === 0 && screenshotDir) {
          await page.screenshot({
            path: path.join(screenshotDir, "desktop-modal.png"),
            fullPage: false,
          });
        }

        // Next button
        const nextBtn = dialog.getByRole("button", { name: /next/i }).first();
        const prevBtn = dialog.getByRole("button", { name: /prev/i }).first();
        await nextBtn.click();
        await page.waitForFunction(
          (prevSrc) => {
            const dlg = document.querySelector('[role="dialog"]');
            if (!dlg) return false;
            const imgs = Array.from(dlg.querySelectorAll("img")).sort(
              (a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width
            );
            return imgs[0] && imgs[0].getAttribute("src") !== prevSrc;
          },
          state1.src,
          { timeout: 5000 }
        );
        const state2 = await getActiveStageImg();
        assert(state2.naturalWidth > 0, `"${proj.label}" 2nd image failed after Next click`);

        // Keyboard ArrowRight
        await page.keyboard.press("ArrowRight");
        await page.waitForFunction(
          (prevSrc) => {
            const dlg = document.querySelector('[role="dialog"]');
            if (!dlg) return false;
            const imgs = Array.from(dlg.querySelectorAll("img")).sort(
              (a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width
            );
            return imgs[0] && imgs[0].getAttribute("src") !== prevSrc;
          },
          state2.src,
          { timeout: 5000 }
        );
        const state3 = await getActiveStageImg();
        assert(state3.naturalWidth > 0, `"${proj.label}" 3rd image failed after ArrowRight`);

        // Keyboard ArrowLeft -> back to state2
        await page.keyboard.press("ArrowLeft");
        await page.waitForFunction(
          (expectedSrc) => {
            const dlg = document.querySelector('[role="dialog"]');
            if (!dlg) return false;
            const imgs = Array.from(dlg.querySelectorAll("img")).sort(
              (a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width
            );
            return imgs[0] && imgs[0].getAttribute("src") === expectedSrc;
          },
          state2.src,
          { timeout: 5000 }
        );

        // Prev button -> back to state1
        await prevBtn.click();
        await page.waitForFunction(
          (expectedSrc) => {
            const dlg = document.querySelector('[role="dialog"]');
            if (!dlg) return false;
            const imgs = Array.from(dlg.querySelectorAll("img")).sort(
              (a, b) => b.getBoundingClientRect().width - a.getBoundingClientRect().width
            );
            return imgs[0] && imgs[0].getAttribute("src") === expectedSrc;
          },
          state1.src,
          { timeout: 5000 }
        );

        // Close alternately via Escape and Close button
        const useEscape = idx % 2 === 1;
        if (useEscape) {
          await page.keyboard.press("Escape");
        } else {
          const closeBtn = dialog.getByRole("button", { name: /close/i }).first();
          await closeBtn.click();
        }
        await dialog.waitFor({ state: "hidden", timeout: 5000 });

        if (useEscape) {
          const focusRestored = await page
            .waitForFunction(
              (btn) => document.activeElement === btn || btn.contains(document.activeElement),
              trigger,
              { timeout: 800 }
            )
            .then(() => true)
            .catch(() => false);
          assert(
            focusRestored,
            `Focus did not return to trigger button after Escape close on "${proj.label}"`
          );
        }

        await card.dispose();
        modalsTested += 1;
      }

      diag.assertClean("Gallery modal lifecycle across all 7 projects");
      return `Verified ${modalsTested}/7 project galleries (Next/Prev/ArrowRight/ArrowLeft/Close/Escape + Arabic paths)`;
    });

    await testCase("Tier 3", "T3.2", "Web3Forms mocked POST payload verification & UI success feedback", async () => {
      let capturedRequest = null;

      await page.route(WEB3FORMS_URL, async (route) => {
        const req = route.request();
        capturedRequest = {
          method: req.method(),
          headers: req.headers(),
          body: req.postDataJSON(),
        };
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            message: "Form submitted successfully",
          }),
        });
      });

      const nameInput = page.getByLabel(/name/i).first();
      const emailInput = page.getByLabel(/email/i).first();
      const messageInput = page.getByLabel(/message/i).first();
      const submitBtn = page.getByRole("button", { name: /send|submit/i }).first();

      await submitBtn.scrollIntoViewIfNeeded();
      await nameInput.fill("Alex Mercer");
      await emailInput.fill("alex.mercer@example.com");
      await messageInput.fill("Looking to collaborate on a multi-tenant Next.js SaaS build.");
      await submitBtn.click();

      await page.waitForFunction(
        () => {
          const regions = Array.from(
            document.querySelectorAll('[role="alert"], [role="status"], [aria-live]')
          );
          return regions.some((r) =>
            /sent|thank|shortly|success|received/i.test(r.textContent || "")
          );
        },
        null,
        { timeout: 5000 }
      );

      assert(capturedRequest !== null, "Web3Forms POST request was not intercepted");
      assert(capturedRequest.method === "POST", `Expected POST, got ${capturedRequest.method}`);
      assert(
        capturedRequest.body?.access_key === EXPECTED_WEB3FORMS_KEY,
        `Unexpected access_key: ${capturedRequest.body?.access_key}`
      );
      assert(
        capturedRequest.body?.from_name === "Alex Mercer",
        `Expected from_name 'Alex Mercer', got '${capturedRequest.body?.from_name}'`
      );
      assert(
        capturedRequest.body?.email === "alex.mercer@example.com",
        `Expected email 'alex.mercer@example.com', got '${capturedRequest.body?.email}'`
      );
      assert(
        capturedRequest.body?.message ===
          "Looking to collaborate on a multi-tenant Next.js SaaS build.",
        `Unexpected message payload: '${capturedRequest.body?.message}'`
      );

      await page.unroute(WEB3FORMS_URL);
      return "Mocked POST verified exact Web3Forms JSON contract + accessible success feedback";
    });

    await testCase("Tier 3", "T3.3", "Keyboard Tab navigation & visible focus rings", async () => {
      await page.evaluate(() => {
        window.scrollTo(0, 0);
        if (document.activeElement instanceof HTMLElement) {
          document.activeElement.blur();
        }
      });

      const focusedControls = [];
      for (let i = 0; i < 10; i++) {
        await page.keyboard.press("Tab");
        const info = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const st = getComputedStyle(el);
          const outlineWidth = parseFloat(st.outlineWidth) || 0;
          const hasOutline = st.outlineStyle !== "none" && outlineWidth > 0;
          const hasShadow = st.boxShadow && st.boxShadow !== "none";
          return {
            tag: el.tagName.toLowerCase(),
            label: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 40),
            hasFocusRing: hasOutline || hasShadow,
          };
        });
        if (info) focusedControls.push(info);
      }

      assert(
        focusedControls.length >= 5,
        `Expected >= 5 focusable interactive elements via Tab, reached ${focusedControls.length}`
      );
      const missingRings = focusedControls.filter((c) => !c.hasFocusRing);
      assert(
        missingRings.length === 0,
        `Keyboard-focused controls missing visible focus ring: ${JSON.stringify(missingRings)}`
      );

      return `${focusedControls.length} tabbed controls all showed visible focus rings`;
    });

    // =========================================================================
    // TIER 4: Real-World Application Scenarios
    // =========================================================================
    console.log("\n=== Tier 4: Real-World Application Scenarios ===");

    await testCase("Tier 4", "T4.1", "Desktop (1440x900) zero overflow & visual screenshot capture", async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);

      if (captureScreenshots && screenshotDir) {
        await page.screenshot({
          path: path.join(screenshotDir, "desktop-top.png"),
          fullPage: false,
        });
      }

      await scrollEntirePage(page);
      await waitForImagesLoaded(page);

      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      assert(
        overflow.scrollWidth <= overflow.clientWidth,
        `Desktop horizontal overflow: scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth}`
      );

      if (captureScreenshots && screenshotDir) {
        await page.screenshot({
          path: path.join(screenshotDir, "desktop-full.png"),
          fullPage: true,
        });
      }

      diag.assertClean("Desktop 1440x900 full journey");
      return `1440x900 overflow check passed (${overflow.scrollWidth}/${overflow.clientWidth})`;
    });

    await testCase("Tier 4", "T4.3", "WCAG AA body text contrast (>= 4.5:1)", async () => {
      const report = await measureContrastAndLuminance(page);
      assert(report.checked >= 15, `Expected >= 15 text nodes checked, got ${report.checked}`);
      assert(
        report.failures.length === 0,
        `WCAG AA contrast failures (< 4.5:1): ${JSON.stringify(report.failures.slice(0, 5))}`
      );
      return `Checked ${report.checked} body text nodes; minimum ratio = ${report.minRatio}:1 (>= 4.5:1)`;
    });
  } finally {
    await desktopContext.close();
  }

  // Mobile 390x844 full journey
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobileContext.newPage();
  const mobileDiag = attachPageDiagnostics(mobilePage);

  try {
    await testCase("Tier 4", "T4.2", "Mobile (390x844) full journey, zero overflow & screenshot capture", async () => {
      const res = await mobilePage.goto(baseUrl, { waitUntil: "domcontentloaded" });
      assert(res !== null && res.status() === 200, `Mobile load failed: status=${res?.status()}`);
      await mobilePage.getByRole("heading", { level: 1 }).waitFor({ state: "visible", timeout: 2000 });
      await mobilePage.waitForLoadState("networkidle").catch(() => {});

      if (captureScreenshots && screenshotDir) {
        await mobilePage.screenshot({
          path: path.join(screenshotDir, "mobile-top.png"),
          fullPage: false,
        });
      }

      await scrollEntirePage(mobilePage);
      await waitForImagesLoaded(mobilePage);

      const overflow = await mobilePage.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      assert(
        overflow.scrollWidth <= overflow.clientWidth,
        `Mobile horizontal overflow: scrollWidth=${overflow.scrollWidth} > clientWidth=${overflow.clientWidth}`
      );

      // Verify mobile menu drawer if a menu button is present
      const menuBtn = mobilePage
        .locator("header button")
        .filter({ hasText: /menu|nav/i })
        .or(mobilePage.locator('header button[aria-label*="menu" i], header button[aria-label*="nav" i]'))
        .first();
      if ((await menuBtn.count()) > 0 && (await menuBtn.isVisible())) {
        await menuBtn.click();
        const drawer = mobilePage.locator('[role="dialog"]').first();
        await drawer.waitFor({ state: "visible", timeout: 3000 });
        await mobilePage.keyboard.press("Escape");
        await drawer.waitFor({ state: "hidden", timeout: 3000 });
      }

      if (captureScreenshots && screenshotDir) {
        await mobilePage.screenshot({
          path: path.join(screenshotDir, "mobile-full.png"),
          fullPage: true,
        });
      }

      mobileDiag.assertClean("Mobile 390x844 full journey");
      return `390x844 overflow check passed (${overflow.scrollWidth}/${overflow.clientWidth}), 0 runtime errors`;
    });
  } finally {
    await mobileContext.close();
  }

  // prefers-reduced-motion: reduce context check
  const reducedMotionContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  const rmPage = await reducedMotionContext.newPage();

  try {
    await testCase("Tier 4", "T4.4", "prefers-reduced-motion: reduce compliance", async () => {
      await rmPage.goto(baseUrl, { waitUntil: "domcontentloaded" });
      await rmPage.getByRole("heading", { level: 1 }).waitFor({ state: "visible", timeout: 2000 });

      const motionResult = await rmPage.evaluate(() => {
        const matches = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const parseMaxSeconds = (durationStr) => {
          return durationStr
            .split(",")
            .map((part) => {
              const s = part.trim();
              if (!s) return 0;
              if (s.endsWith("ms")) return parseFloat(s) / 1000;
              if (s.endsWith("s")) return parseFloat(s);
              return 0;
            })
            .reduce((max, val) => Math.max(max, val), 0);
        };

        const violations = [];
        for (const el of Array.from(document.querySelectorAll("body *"))) {
          const st = getComputedStyle(el);
          if (st.display === "none" || st.visibility === "hidden") continue;
          const animSec = st.animationName !== "none" ? parseMaxSeconds(st.animationDuration) : 0;
          const transSec = parseMaxSeconds(st.transitionDuration);
          if (animSec > 0.02 || transSec > 0.02) {
            violations.push({
              tag: el.tagName.toLowerCase(),
              animationDuration: st.animationDuration,
              transitionDuration: st.transitionDuration,
            });
          }
        }

        return {
          matches,
          violationCount: violations.length,
          sampleViolations: violations.slice(0, 5),
        };
      });

      assert(motionResult.matches === true, "Media query prefers-reduced-motion: reduce did not match");
      assert(
        motionResult.violationCount === 0,
        `Found ${motionResult.violationCount} elements with animation/transition > 20ms under reduced motion: ${JSON.stringify(motionResult.sampleViolations)}`
      );

      return "prefers-reduced-motion: reduce active with <= 20ms animations/transitions";
    });
  } finally {
    await reducedMotionContext.close();
  }
}
