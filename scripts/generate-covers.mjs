#!/usr/bin/env node
/**
 * MOBX Studio Cover Generator
 * Renders high-DPI (1920x1200) Awwwards/Sofiya-style multi-device mockup covers
 * from real project screenshots using Playwright Chromium + Pillow WebP compression.
 *
 * Usage:
 *   node scripts/generate-covers.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";

const ROOT = "/home/mobx/Projects/MOBX";
const OUT_DIR = path.join(ROOT, "public", "covers");
fs.mkdirSync(OUT_DIR, { recursive: true });

function toDataUri(relPath) {
  const full = path.join(ROOT, relPath);
  const ext = path.extname(full).toLowerCase();
  const mime =
    ext === ".jpg" || ext === ".jpeg"
      ? "image/jpeg"
      : ext === ".webp"
        ? "image/webp"
        : "image/png";
  const buf = fs.readFileSync(full);
  return `data:${mime};base64,${buf.toString("base64")}`;
}

/**
 * Reusable studio cover specifications.
 * Add any project here once its screenshots folder is ready!
 */
const COVERS = [
  {
    id: "menumasry",
    template: "sofiya-triple",
    chromeTheme: "dark",
    bezelStyle: "gold-titanium",
    urlLabel: "app.menumasry.com/dashboard",
    bgCss: `
      radial-gradient(65% 65% at 72% 48%, rgba(202, 155, 82, 0.34) 0%, rgba(122, 86, 36, 0.14) 42%, transparent 74%),
      radial-gradient(55% 60% at 18% 82%, rgba(168, 122, 58, 0.24) 0%, transparent 65%),
      linear-gradient(135deg, #12100d 0%, #1d1710 48%, #0d0b09 100%)
    `,
    desktop: {
      src: "public/صور منيو مصري/Screenshot from 2026-11-27 19-28-54.png",
      objectPosition: "top right",
    },
    phoneFront: {
      src: "public/صور منيو مصري/screenshot-2026-11-27-192731.png",
      cropTop: 0,
      statusBar: false,
      bg: "#ffffff",
    },
    phoneBack: {
      src: "public/صور منيو مصري/screenshot-2026-11-27-192638.png",
      cropTop: 0,
      statusBar: true,
      statusBarDark: true,
      bg: "#12100d",
    },
  },
  {
    id: "el-fakharany-pastry",
    template: "sofiya-triple",
    chromeTheme: "light",
    bezelStyle: "dark-titanium",
    urlLabel: "elfakharanypastry.com",
    bgCss: `
      radial-gradient(62% 62% at 74% 45%, rgba(212, 158, 96, 0.26) 0%, rgba(125, 22, 42, 0.18) 46%, transparent 76%),
      radial-gradient(58% 60% at 14% 86%, rgba(158, 28, 52, 0.42) 0%, transparent 68%),
      linear-gradient(135deg, #2d0710 0%, #5c1122 50%, #24050c 100%)
    `,
    desktop: {
      src: "public/صور الفخراني/Screenshot from 2026-11-27 19-32-17.png",
      objectPosition: "top center",
    },
    phoneFront: {
      src: "public/صور الفخراني/screenshot-2026-11-27-193250.png",
      cropTop: 0,
      statusBar: true,
      statusBarDark: false,
      bg: "#f8f4ee",
    },
    phoneBack: {
      src: "public/صور الفخراني/WhatsApp Image 2026-11-27 at 7.35.40 PM.jpeg",
      cropTop: 4.5,
      statusBar: false,
      bg: "#ffffff",
    },
  },
  {
    id: "el-fakharany-mobile",
    template: "pomu-mobile",
    bezelStyle: "dark-titanium",
    bgCss: `
      radial-gradient(52% 58% at 50% 50%, rgba(168, 32, 58, 0.42) 0%, rgba(110, 18, 36, 0.24) 44%, transparent 78%),
      radial-gradient(48% 52% at 15% 20%, rgba(222, 174, 130, 0.16) 0%, transparent 65%),
      linear-gradient(135deg, #21070d 0%, #3d0d19 48%, #1a050a 100%)
    `,
    centerGlow: "rgba(232, 165, 118, 0.45)",
    phones: [
      {
        src: "public/صور الفخراني/screenshot-2026-11-27-193315.png",
        cropTop: 0,
        statusBar: true,
        statusBarDark: false,
        bg: "#f8f4ee",
      },
      {
        src: "public/صور الفخراني/screenshot-2026-11-27-193250.png",
        cropTop: 0,
        statusBar: true,
        statusBarDark: false,
        bg: "#f8f4ee",
      },
      {
        src: "public/صور الفخراني/WhatsApp Image 2026-11-27 at 7.35.40 PM (1).jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#f3efec",
        hero: true,
      },
      {
        src: "public/صور الفخراني/WhatsApp Image 2026-11-27 at 7.35.40 PM (3).jpeg",
        cropTop: 4.5,
        statusBar: false,
        bg: "#4a4644",
      },
      {
        src: "public/صور الفخراني/WhatsApp Image 2026-11-27 at 7.35.40 PM.jpeg",
        cropTop: 4.5,
        statusBar: false,
        bg: "#ffffff",
      },
    ],
  },
];

function renderSofiyaTripleHtml(cfg) {
  const desktopUri = toDataUri(cfg.desktop.src);
  const frontUri = toDataUri(cfg.phoneFront.src);
  const backUri = toDataUri(cfg.phoneBack.src);

  const isDarkChrome = cfg.chromeTheme === "dark";
  const isGoldBezel = cfg.bezelStyle === "gold-titanium";

  const frameOuterBg = isGoldBezel
    ? "linear-gradient(145deg, #d7b77e 0%, #7d6238 28%, #262018 52%, #b59259 84%, #574223 100%)"
    : "linear-gradient(145deg, #4b4e57 0%, #1d1f24 34%, #101114 62%, #3a3d45 100%)";

  const frameSideBtn = isGoldBezel ? "#8d7042" : "#25272d";

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px;
    height: 1200px;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .stage {
    position: relative;
    width: 1920px;
    height: 1200px;
    background: ${cfg.bgCss};
    overflow: hidden;
  }

  /* Subtle studio vignette & soft light bloom */
  .stage::before {
    content: "";
    position: absolute;
    inset: 0;
    background:
      radial-gradient(90% 85% at 50% 48%, transparent 55%, rgba(0, 0, 0, 0.34) 100%);
    pointer-events: none;
    z-index: 2;
  }

  /* Soft ambient glow halo right behind the desktop window */
  .glow-back {
    position: absolute;
    left: 6%;
    top: 10%;
    width: 72%;
    height: 78%;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.14) 0%, transparent 66%);
    filter: blur(50px);
    z-index: 1;
  }

  /* =========================================================
     1. DESKTOP BROWSER / TABLET WINDOW (Sofiya left-center)
     ========================================================= */
  .desktop-win {
    position: absolute;
    left: 78px;
    top: 204px;
    width: 1356px;
    height: 788px;
    border-radius: 22px;
    background: ${isDarkChrome ? "#121110" : "#f5f5f3"};
    border: 1.5px solid ${isDarkChrome ? "rgba(230, 198, 138, 0.22)" : "rgba(255, 255, 255, 0.72)"};
    box-shadow:
      0 52px 120px -20px rgba(0, 0, 0, 0.62),
      0 18px 42px -12px rgba(0, 0, 0, 0.42),
      inset 0 1px 0 ${isDarkChrome ? "rgba(255, 232, 185, 0.18)" : "rgba(255, 255, 255, 0.9)"};
    overflow: hidden;
    display: flex;
    flex-direction: column;
    z-index: 10;
  }

  .win-bar {
    height: 44px;
    flex-shrink: 0;
    background: ${isDarkChrome ? "#171512" : "#efefec"};
    border-bottom: 1px solid ${isDarkChrome ? "rgba(255, 255, 255, 0.07)" : "rgba(0, 0, 0, 0.07)"};
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 18px;
  }

  .win-dots {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .win-dot {
    width: 11px;
    height: 11px;
    border-radius: 50%;
    background: ${isDarkChrome ? "rgba(255, 255, 255, 0.16)" : "rgba(0, 0, 0, 0.16)"};
  }

  .win-url {
    height: 24px;
    min-width: 310px;
    padding: 0 22px;
    border-radius: 8px;
    background: ${isDarkChrome ? "rgba(255, 255, 255, 0.06)" : "rgba(0, 0, 0, 0.06)"};
    color: ${isDarkChrome ? "rgba(255, 255, 255, 0.45)" : "rgba(0, 0, 0, 0.45)"};
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.02em;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .win-spacer { width: 52px; }

  .win-screen {
    position: relative;
    flex: 1;
    width: 100%;
    overflow: hidden;
    background: ${isDarkChrome ? "#0c0b0a" : "#ffffff"};
  }

  .win-screen img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: ${cfg.desktop.objectPosition || "top center"};
    display: block;
  }

  /* =========================================================
     2 & 3. REALISTIC TITANIUM iPHONE MOCKUPS (Back + Front)
     ========================================================= */
  .phone {
    position: absolute;
    padding: 11px;
    border-radius: 50px;
    background: ${frameOuterBg};
    box-shadow:
      0 48px 100px -16px rgba(0, 0, 0, 0.68),
      0 18px 38px -10px rgba(0, 0, 0, 0.45),
      inset 0 0 0 1.5px rgba(255, 255, 255, 0.22);
  }

  /* Inner dark glass bezel */
  .phone-inner {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 40px;
    padding: 5px;
    background: #0a0a0c;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  }

  .phone-screen {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 36px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .ios-bar {
    height: 40px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 22px 0;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: -0.01em;
    z-index: 5;
  }

  .ios-icons {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 10px;
    font-weight: 700;
  }

  .ios-batt {
    width: 21px;
    height: 10px;
    border-radius: 3px;
    border: 1.3px solid currentColor;
    padding: 1.5px;
    display: inline-flex;
  }
  .ios-batt-fill {
    width: 100%;
    height: 100%;
    border-radius: 1.5px;
    background: currentColor;
  }

  .phone-img-wrap {
    position: relative;
    flex: 1;
    width: 100%;
    overflow: hidden;
  }

  .phone-img-wrap img {
    position: absolute;
    left: 0;
    width: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }

  /* Authentic Dynamic Island */
  .island {
    position: absolute;
    top: 11px;
    left: 50%;
    transform: translateX(-50%);
    width: 96px;
    height: 24px;
    border-radius: 999px;
    background: #09090b;
    z-index: 10;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.25);
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 9px;
  }

  .island-lens {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #2b3b55 0%, #0d1119 65%, #050608 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  /* Bottom iOS Home Indicator */
  .home-bar {
    position: absolute;
    bottom: 8px;
    left: 50%;
    transform: translateX(-50%);
    width: 110px;
    height: 4px;
    border-radius: 999px;
    background: rgba(15, 15, 18, 0.34);
    z-index: 10;
  }

  /* Side hardware buttons */
  .btn-vol-1, .btn-vol-2, .btn-pwr {
    position: absolute;
    background: ${frameSideBtn};
    border-radius: 3px;
  }
  .btn-vol-1 { left: -4px; top: 128px; width: 4px; height: 42px; }
  .btn-vol-2 { left: -4px; top: 184px; width: 4px; height: 42px; }
  .btn-pwr   { right: -4px; top: 158px; width: 4px; height: 64px; }

  /* Back-Right Phone (Sofiya upper right) */
  .phone-back {
    right: 78px;
    top: 96px;
    width: 332px;
    height: 676px;
    z-index: 20;
  }

  /* Front-Right Overlapping Phone (Sofiya lower right foreground) */
  .phone-front {
    right: 266px;
    bottom: 62px;
    width: 368px;
    height: 748px;
    z-index: 30;
    box-shadow:
      -26px 28px 70px rgba(0, 0, 0, 0.58),
      0 52px 110px -15px rgba(0, 0, 0, 0.72),
      inset 0 0 0 1.5px rgba(255, 255, 255, 0.25);
  }
</style>
</head>
<body>
  <div class="stage">
    <div class="glow-back"></div>

    <!-- Desktop Window -->
    <div class="desktop-win">
      <div class="win-bar">
        <div class="win-dots">
          <span class="win-dot"></span>
          <span class="win-dot"></span>
          <span class="win-dot"></span>
        </div>
        <div class="win-url">${cfg.urlLabel}</div>
        <div class="win-spacer"></div>
      </div>
      <div class="win-screen">
        <img src="${desktopUri}" alt="" />
      </div>
    </div>

    <!-- Back-Right iPhone -->
    <div class="phone phone-back">
      <span class="btn-vol-1"></span>
      <span class="btn-vol-2"></span>
      <span class="btn-pwr"></span>
      <div class="phone-inner">
        <div class="phone-screen" style="background:${cfg.phoneBack.bg}">
          <div class="island"><span class="island-lens"></span></div>
          ${
            cfg.phoneBack.statusBar
              ? `<div class="ios-bar" style="color:${cfg.phoneBack.statusBarDark ? "#f5f2eb" : "#1a1a1a"};background:${cfg.phoneBack.bg}">
                  <span>9:41</span>
                  <span class="ios-icons"><span>5G</span><span class="ios-batt"><span class="ios-batt-fill"></span></span></span>
                </div>`
              : ""
          }
          <div class="phone-img-wrap">
            <img
              src="${backUri}"
              alt=""
              style="top:-${cfg.phoneBack.cropTop || 0}%;height:${100 + (cfg.phoneBack.cropTop || 0)}%;"
            />
          </div>
          <div class="home-bar"></div>
        </div>
      </div>
    </div>

    <!-- Front-Right Overlapping iPhone -->
    <div class="phone phone-front">
      <span class="btn-vol-1"></span>
      <span class="btn-vol-2"></span>
      <span class="btn-pwr"></span>
      <div class="phone-inner">
        <div class="phone-screen" style="background:${cfg.phoneFront.bg}">
          <div class="island"><span class="island-lens"></span></div>
          ${
            cfg.phoneFront.statusBar
              ? `<div class="ios-bar" style="color:${cfg.phoneFront.statusBarDark ? "#f5f2eb" : "#1a1a1a"};background:${cfg.phoneFront.bg}">
                  <span>9:41</span>
                  <span class="ios-icons"><span>5G</span><span class="ios-batt"><span class="ios-batt-fill"></span></span></span>
                </div>`
              : ""
          }
          <div class="phone-img-wrap">
            <img
              src="${frontUri}"
              alt=""
              style="top:-${cfg.phoneFront.cropTop || 0}%;height:${100 + (cfg.phoneFront.cropTop || 0)}%;"
            />
          </div>
          <div class="home-bar"></div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function renderPomuMobileHtml(cfg) {
  const isGoldBezel = cfg.bezelStyle === "gold-titanium";
  const frameOuterBg = isGoldBezel
    ? "linear-gradient(145deg, #d7b77e 0%, #7d6238 28%, #262018 52%, #b59259 84%, #574223 100%)"
    : "linear-gradient(145deg, #3f424a 0%, #17191e 35%, #0c0d10 65%, #32353d 100%)";

  // Identical horizontal spacing inside a single rotated flex row;
  // only vertical offset (y) alternates up/down per phone like a Figma POMU grid!
  const slots = [
    { y: 190, z: 12 },
    { y: -35, z: 18 },
    { y: 75, z: 30, hero: true },
    { y: -150, z: 22 },
    { y: 55, z: 16 },
  ];

  const phonesHtml = cfg.phones
    .slice(0, 5)
    .map((ph, i) => {
      const slot = slots[i];
      const uri = toDataUri(ph.src);
      return `
        <div class="fan-phone ${slot.hero ? "is-hero" : ""}" style="transform:translateY(${slot.y}px);z-index:${slot.z};">
          ${slot.hero ? `<div class="hero-halo"></div>` : ""}
          <div class="phone-body">
            <div class="phone-inner">
              <div class="phone-screen" style="background:${ph.bg}">
                <div class="island"><span class="island-lens"></span></div>
                ${
                  ph.statusBar
                    ? `<div class="ios-bar" style="color:${ph.statusBarDark ? "#f5f2eb" : "#1a1a1a"};background:${ph.bg}">
                        <span>9:41</span>
                        <span class="ios-icons"><span>5G</span><span class="ios-batt"><span class="ios-batt-fill"></span></span></span>
                      </div>`
                    : ""
                }
                <div class="phone-img-wrap">
                  <img
                    src="${uri}"
                    alt=""
                    style="top:-${ph.cropTop || 0}%;height:${100 + (ph.cropTop || 0)}%;"
                  />
                </div>
                <div class="home-bar"></div>
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("\n");

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 1920px;
    height: 1200px;
    overflow: hidden;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  .stage {
    position: relative;
    width: 1920px;
    height: 1200px;
    background: ${cfg.bgCss};
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  /* Single rotated flex track guarantees 100% identical spacing between every phone */
  .fan-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 54px;
    transform: rotate(-11deg);
  }

  .fan-phone {
    position: relative;
    flex-shrink: 0;
    width: 306px;
    height: 636px;
  }

  .fan-phone.is-hero {
    width: 326px;
    height: 678px;
  }

  .hero-halo {
    position: absolute;
    inset: -32px;
    border-radius: 72px;
    background: radial-gradient(circle, ${cfg.centerGlow || "rgba(128,18,38,0.28)"} 0%, transparent 72%);
    filter: blur(34px);
    z-index: -1;
  }

  .phone-body {
    position: relative;
    width: 100%;
    height: 100%;
    padding: 10px;
    border-radius: 48px;
    background: ${frameOuterBg};
    box-shadow:
      -18px 34px 72px -12px rgba(24, 10, 14, 0.34),
      0 14px 28px -8px rgba(24, 10, 14, 0.22),
      inset 0 0 0 1.5px rgba(255, 255, 255, 0.22);
  }

  .fan-phone.is-hero .phone-body {
    box-shadow:
      -24px 44px 96px -14px rgba(42, 8, 16, 0.48),
      0 18px 38px -10px rgba(42, 8, 16, 0.32),
      inset 0 0 0 1.5px rgba(255, 255, 255, 0.26);
  }

  .phone-inner {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 39px;
    padding: 5px;
    background: #0a0a0c;
  }

  .phone-screen {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 35px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .ios-bar {
    height: 38px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 20px 0;
    font-size: 11px;
    font-weight: 600;
    z-index: 5;
  }

  .ios-icons {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 9.5px;
    font-weight: 700;
  }

  .ios-batt {
    width: 20px;
    height: 9.5px;
    border-radius: 2.5px;
    border: 1.2px solid currentColor;
    padding: 1.5px;
    display: inline-flex;
  }
  .ios-batt-fill {
    width: 100%;
    height: 100%;
    border-radius: 1px;
    background: currentColor;
  }

  .phone-img-wrap {
    position: relative;
    flex: 1;
    width: 100%;
    overflow: hidden;
  }

  .phone-img-wrap img {
    position: absolute;
    left: 0;
    width: 100%;
    object-fit: cover;
    object-position: top center;
    display: block;
  }

  .island {
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    width: 90px;
    height: 22px;
    border-radius: 999px;
    background: #09090b;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding-right: 8px;
  }

  .island-lens {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #2b3b55 0%, #0d1119 65%, #050608 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .home-bar {
    position: absolute;
    bottom: 7px;
    left: 50%;
    transform: translateX(-50%);
    width: 104px;
    height: 3.5px;
    border-radius: 999px;
    background: rgba(15, 15, 18, 0.3);
    z-index: 10;
  }
</style>
</head>
<body>
  <div class="stage">
    <div class="fan-row">
      ${phonesHtml}
    </div>
  </div>
</body>
</html>`;
}

async function run() {
  const browser = await chromium.launch({
    headless: true,
    executablePath:
      "/home/mobx/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome",
  });

  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1200 },
      deviceScaleFactor: 1,
    });

    for (const cover of COVERS) {
      const html =
        cover.template === "pomu-mobile"
          ? renderPomuMobileHtml(cover)
          : renderSofiyaTripleHtml(cover);
      await page.setContent(html, { waitUntil: "load" });
      await page.waitForTimeout(150);

      const pngPath = path.join(OUT_DIR, `${cover.id}.png`);
      const webpPath = path.join(OUT_DIR, `${cover.id}.webp`);
      await page.screenshot({ path: pngPath, type: "png" });

      // Convert PNG -> crisp high-quality WebP (90% smaller for instant WebGL texture load)
      execFileSync("python3", [
        "-c",
        `from PIL import Image; Image.open(${JSON.stringify(pngPath)}).save(${JSON.stringify(webpPath)}, "WEBP", quality=92, method=6)`,
      ]);
      fs.unlinkSync(pngPath);

      const kb = Math.round(fs.statSync(webpPath).size / 1024);
      console.log(`Generated ${webpPath} (${kb} KB)`);
    }
  } finally {
    await browser.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
