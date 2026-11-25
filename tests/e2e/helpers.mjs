import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, "../..");
export const DEFAULT_BASE_URL = "http://127.0.0.1:3000";
export const DEFAULT_CHROMIUM_PATH =
  "/home/mobx/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome";
export const DEFAULT_SCREENSHOT_DIR = path.join(
  REPO_ROOT,
  ".agents",
  "teamwork",
  "e2e_screenshots"
);

export const WEB3FORMS_URL = "https://api.web3forms.com/submit";
export const EXPECTED_WEB3FORMS_KEY = "8fa94102-2cea-460a-b92a-bdd6d673631f";

export function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

export function runGit(args) {
  return execFileSync("git", args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

export function resolveChromiumExecutable() {
  const configured =
    process.env.CHROMIUM_EXECUTABLE_PATH || DEFAULT_CHROMIUM_PATH;
  if (fs.existsSync(configured)) {
    return configured;
  }
  const fallbackHeadless =
    "/home/mobx/.cache/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-linux64/chrome-headless-shell";
  if (fs.existsSync(fallbackHeadless)) {
    return fallbackHeadless;
  }
  return undefined;
}

export function createRunner(suiteResults) {
  return async function testCase(tier, id, description, fn) {
    const start = Date.now();
    try {
      const detail = await fn();
      const durationMs = Date.now() - start;
      suiteResults.push({
        tier,
        id,
        description,
        status: "PASS",
        durationMs,
        detail: detail || "",
      });
      const suffix = detail ? ` — ${detail}` : "";
      console.log(`  [PASS] [${tier}] ${id}: ${description} (${durationMs}ms)${suffix}`);
    } catch (err) {
      const durationMs = Date.now() - start;
      const message = err instanceof Error ? err.message : String(err);
      suiteResults.push({
        tier,
        id,
        description,
        status: "FAIL",
        durationMs,
        detail: message,
      });
      console.error(`  [FAIL] [${tier}] ${id}: ${description} (${durationMs}ms)\n         ${message}`);
    }
  };
}

export function attachPageDiagnostics(page) {
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResponses = [];
  const imageResponses = [];
  let allowWeb3FormsError = false;

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      const text = msg.text();
      if (allowWeb3FormsError && text.includes("500")) {
        return;
      }
      consoleErrors.push(text);
    }
  });

  page.on("pageerror", (err) => {
    pageErrors.push(err instanceof Error ? err.message : String(err));
  });

  page.on("requestfailed", (req) => {
    failedRequests.push({
      url: req.url(),
      resourceType: req.resourceType(),
      failure: req.failure()?.errorText || "unknown",
    });
  });

  page.on("response", (res) => {
    const url = res.url();
    const status = res.status();
    const req = res.request();
    if (req.resourceType() === "image") {
      imageResponses.push({ url, status });
    }
    if (status >= 400) {
      if (allowWeb3FormsError && url.startsWith(WEB3FORMS_URL)) {
        return;
      }
      badResponses.push({
        url,
        status,
        resourceType: req.resourceType(),
      });
    }
  });

  return {
    consoleErrors,
    pageErrors,
    failedRequests,
    badResponses,
    imageResponses,
    setAllowWeb3FormsError(flag) {
      allowWeb3FormsError = flag;
    },
    assertClean(contextLabel) {
      assert(
        consoleErrors.length === 0,
        `${contextLabel}: unexpected console errors: ${JSON.stringify(consoleErrors)}`
      );
      assert(
        pageErrors.length === 0,
        `${contextLabel}: uncaught page errors: ${JSON.stringify(pageErrors)}`
      );
      assert(
        failedRequests.length === 0,
        `${contextLabel}: failed network requests: ${JSON.stringify(failedRequests)}`
      );
      assert(
        badResponses.length === 0,
        `${contextLabel}: HTTP >= 400 responses: ${JSON.stringify(badResponses)}`
      );
    },
  };
}

export async function scrollEntirePage(page) {
  await page.evaluate(async () => {
    const total = document.body.scrollHeight;
    const step = Math.max(300, Math.floor(window.innerHeight * 0.7));
    for (let y = 0; y <= total; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, total);
    await new Promise((r) => setTimeout(r, 150));
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle").catch(() => {});
}

export async function waitForImagesLoaded(page) {
  await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll("img"));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((resolve) => {
          const timer = setTimeout(resolve, 6000);
          img.addEventListener(
            "load",
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
          img.addEventListener(
            "error",
            () => {
              clearTimeout(timer);
              resolve();
            },
            { once: true }
          );
        });
      })
    );
  });
}

/**
 * Finds the opaque-box single-project container for a given project regex inside the Work/Projects region.
 * Returns a Playwright Locator for that container element, using data-free structural heuristics.
 */
export async function locateProjectCard(page, titleRegexSource, excludeRegexSource = null) {
  const allProjectTokens = [
    "MenuMasry",
    "El Fakharany Pastry",
    "King Tal",
    "Alorouba Foods",
    "Wael Elgendy",
    "Riaza Egypt",
    "Remontada Store",
    "Start Agency",
    "Educational Platform MVP",
    "ePark Landing Page",
  ];

  const handle = await page.evaluateHandle(
    ({ titleSrc, excludeSrc, projectTokens }) => {
      const titleRe = new RegExp(titleSrc, "i");
      const excludeRe = excludeSrc ? new RegExp(excludeSrc, "i") : null;

      // Scope to the section/region containing Selected Work / Projects, avoiding Experience
      const headings = Array.from(document.querySelectorAll("h2"));
      const workH2 = headings.find((h) =>
        /selected work|projects/i.test(h.textContent || "")
      );
      const workScope = workH2
        ? workH2.closest("section") || workH2.parentElement || document.body
        : document.body;

      // Also guard against Experience section if workScope fell back to body
      const expH2 = headings.find((h) => /experience/i.test(h.textContent || ""));
      const expScope = expH2 ? expH2.closest("section") : null;

      const candidateHeadings = Array.from(
        workScope.querySelectorAll("h3, h4, [role='heading']")
      ).filter((el) => {
        if (expScope && expScope !== workScope && expScope.contains(el)) {
          return false;
        }
        const txt = (el.textContent || "").trim();
        if (!titleRe.test(txt)) return false;
        if (excludeRe && excludeRe.test(txt)) return false;
        return true;
      });

      if (candidateHeadings.length === 0) {
        return null;
      }
      const targetHeading = candidateHeadings[0];

      // Walk up while ancestor still holds only ONE distinct project heading
      let current = targetHeading;
      while (current.parentElement && current.parentElement !== workScope && current.parentElement !== document.body) {
        const parent = current.parentElement;
        const innerHeadings = Array.from(
          parent.querySelectorAll("h3, h4, [role='heading']")
        );
        const matchedProjects = new Set();
        for (const ih of innerHeadings) {
          const text = (ih.textContent || "").trim();
          for (const tok of projectTokens) {
            if (text.toLowerCase().includes(tok.toLowerCase())) {
              // Distinguish Start Agency (Main) vs (Experimental)
              if (tok === "Start Agency") {
                matchedProjects.add(
                  /experimental/i.test(text)
                    ? "Start Agency Experimental"
                    : "Start Agency Main"
                );
              } else {
                matchedProjects.add(tok);
              }
            }
          }
        }
        if (matchedProjects.size > 1) {
          break;
        }
        current = parent;
      }
      return current;
    },
    {
      titleSrc: titleRegexSource,
      excludeSrc: excludeRegexSource,
      projectTokens: allProjectTokens,
    }
  );

  const element = handle.asElement();
  if (!element) {
    await handle.dispose();
    return null;
  }
  return element;
}

export async function measureContrastAndLuminance(page) {
  return page.evaluate(() => {
    function parseCssColor(str) {
      if (!str || str === "transparent") return null;
      const rgbaMatch = str.match(
        /rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+%?))?\s*\)/i
      );
      if (rgbaMatch) {
        let a = 1;
        if (rgbaMatch[4] !== undefined) {
          a = rgbaMatch[4].endsWith("%")
            ? parseFloat(rgbaMatch[4]) / 100
            : parseFloat(rgbaMatch[4]);
        }
        return {
          r: Number(rgbaMatch[1]) / 255,
          g: Number(rgbaMatch[2]) / 255,
          b: Number(rgbaMatch[3]) / 255,
          a,
        };
      }
      const srgbMatch = str.match(
        /color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/i
      );
      if (srgbMatch) {
        let a = 1;
        if (srgbMatch[4] !== undefined) {
          a = srgbMatch[4].endsWith("%")
            ? parseFloat(srgbMatch[4]) / 100
            : parseFloat(srgbMatch[4]);
        }
        return {
          r: Number(srgbMatch[1]),
          g: Number(srgbMatch[2]),
          b: Number(srgbMatch[3]),
          a,
        };
      }
      return null;
    }

    function compositeOver(fg, bg) {
      const a = fg.a;
      return {
        r: fg.r * a + bg.r * (1 - a),
        g: fg.g * a + bg.g * (1 - a),
        b: fg.b * a + bg.b * (1 - a),
        a: 1,
      };
    }

    function relativeLuminance(c) {
      const toLinear = (v) =>
        v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      return (
        0.2126 * toLinear(c.r) +
        0.7152 * toLinear(c.g) +
        0.0722 * toLinear(c.b)
      );
    }

    function contrastRatio(c1, c2) {
      const l1 = relativeLuminance(c1);
      const l2 = relativeLuminance(c2);
      const hi = Math.max(l1, l2);
      const lo = Math.min(l1, l2);
      return (hi + 0.05) / (lo + 0.05);
    }

    const htmlBg = parseCssColor(getComputedStyle(document.documentElement).backgroundColor);
    const bodyBg = parseCssColor(getComputedStyle(document.body).backgroundColor);
    let rootCanvas = { r: 0.05, g: 0.05, b: 0.06, a: 1 };
    if (htmlBg && htmlBg.a > 0) rootCanvas = compositeOver(htmlBg, rootCanvas);
    if (bodyBg && bodyBg.a > 0) rootCanvas = compositeOver(bodyBg, rootCanvas);

    const bodyLuminance = relativeLuminance(rootCanvas);

    function getEffectiveBg(el) {
      const chain = [];
      let cur = el;
      while (cur && cur.nodeType === 1) {
        const bg = parseCssColor(getComputedStyle(cur).backgroundColor);
        if (bg && bg.a > 0) {
          chain.push(bg);
        }
        cur = cur.parentElement;
      }
      let acc = rootCanvas;
      for (let i = chain.length - 1; i >= 0; i--) {
        acc = compositeOver(chain[i], acc);
      }
      return acc;
    }

    const textSelectors = "p, li, label, dd";
    const candidates = Array.from(document.querySelectorAll(textSelectors));
    const failures = [];
    let checked = 0;
    let minRatio = Infinity;

    for (const el of candidates) {
      const style = getComputedStyle(el);
      if (
        style.display === "none" ||
        style.visibility === "hidden" ||
        parseFloat(style.opacity) === 0
      ) {
        continue;
      }
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) continue;
      const text = (el.textContent || "").trim();
      if (!text) continue;

      const fg = parseCssColor(style.color);
      if (!fg) continue;
      const bg = getEffectiveBg(el);
      const effectiveFg = fg.a < 1 ? compositeOver(fg, bg) : fg;
      const ratio = contrastRatio(effectiveFg, bg);
      checked += 1;
      if (ratio < minRatio) minRatio = ratio;

      const fontSize = parseFloat(style.fontSize);
      const fontWeight = parseInt(style.fontWeight, 10) || 400;
      const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
      const threshold = isLargeText ? 3.0 : 4.5;

      if (ratio < threshold) {
        failures.push({
          tag: el.tagName.toLowerCase(),
          text: text.slice(0, 60),
          ratio: Number(ratio.toFixed(2)),
          threshold,
          color: style.color,
        });
      }
    }

    return {
      bodyLuminance: Number(bodyLuminance.toFixed(4)),
      colorScheme: getComputedStyle(document.documentElement).colorScheme,
      checked,
      minRatio: minRatio === Infinity ? null : Number(minRatio.toFixed(2)),
      failures,
    };
  });
}

export function ensureScreenshotDir() {
  const dir = process.env.E2E_SCREENSHOT_DIR || DEFAULT_SCREENSHOT_DIR;
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
