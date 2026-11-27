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
  {
    id: "el-fakharany-dashboard",
    template: "desktop-layered",
    bgCss: `
      radial-gradient(62% 62% at 74% 38%, rgba(212, 245, 36, 0.2) 0%, rgba(110, 134, 18, 0.1) 46%, transparent 74%),
      radial-gradient(54% 58% at 16% 84%, rgba(164, 198, 28, 0.16) 0%, transparent 66%),
      linear-gradient(135deg, #090a07 0%, #15180d 50%, #070806 100%)
    `,
    backDesktop: {
      src: "public/صور الفخراني/screenshot-2026-11-27-193830.png",
      chromeTheme: "dark",
      urlLabel: "admin.elfakharanypastry.com/retention",
      objectPosition: "top center",
      blurMasks: [
        // 523 (peak orders)
        { l: 74.0, t: 19.0, w: 7.8, h: 5.8, r: 7 },
        // 290 (peak avg/hr)
        { l: 61.2, t: 22.0, w: 10.5, h: 5.0, r: 5.5 },
        // 523 badge (top-left)
        { l: 4.2, t: 16.0, w: 5.0, h: 4.2, r: 5.5 },
        // 26.4% (RPR retention)
        { l: 70.0, t: 68.0, w: 12.4, h: 7.8, r: 7.5 },
        // 26.4% returning sub-label
        { l: 74.8, t: 81.0, w: 7.0, h: 3.4, r: 5 },
        // 1.5 / 6.6 retention footer stats
        { l: 61.0, t: 88.6, w: 20.6, h: 5.0, r: 5.5 },
        // 3,180 total customers
        { l: 40.2, t: 69.0, w: 9.0, h: 7.6, r: 7 },
      ],
    },
    frontDesktop: {
      src: "public/صور الفخراني/screenshot-2026-11-27-193722.png",
      chromeTheme: "dark",
      urlLabel: "admin.elfakharanypastry.com/dashboard",
      objectPosition: "top center",
      blurMasks: [
        // 1,942,012 ج.م (total revenue)
        { l: 67.6, t: 30.8, w: 14.5, h: 6.4, r: 7.5 },
        // 4,928 (total orders)
        { l: 54.0, t: 30.8, w: 8.6, h: 6.0, r: 7 },
        // 401 ج.م (AOV)
        { l: 35.0, t: 30.8, w: 7.6, h: 6.0, r: 7 },
        // 84 (2%) cancelled + 98% completion
        { l: 2.8, t: 30.5, w: 6.0, h: 10.2, r: 6 },
        // 1,942,012 big dotted chart total
        { l: 64.4, t: 58.0, w: 18.2, h: 8.8, r: 8 },
        // المتوسط: 64,734 ج.م
        { l: 57.6, t: 62.0, w: 9.2, h: 4.0, r: 5.5 },
        // الأعلى (06/11): 105,399 ج.م
        { l: 30.0, t: 61.6, w: 11.4, h: 4.2, r: 5.5 },
        // 4,928 طلب pill
        { l: 3.4, t: 53.5, w: 6.2, h: 4.2, r: 5.5 },
        // 97% gauge
        { l: 12.6, t: 68.6, w: 6.6, h: 7.6, r: 7 },
        // 4,799 / 45 / 84 breakdown counts
        { l: 2.8, t: 81.8, w: 8.2, h: 13.4, r: 6.5 },
      ],
    },
  },
  {
    id: "king-tal",
    template: "sofiya-triple",
    chromeTheme: "dark",
    bezelStyle: "dark-titanium",
    urlLabel: "admin.kingtal.com/analytics",
    bgCss: `
      radial-gradient(62% 62% at 74% 46%, rgba(37, 99, 235, 0.34) 0%, rgba(18, 44, 110, 0.18) 46%, transparent 76%),
      radial-gradient(56% 58% at 16% 84%, rgba(56, 130, 246, 0.24) 0%, transparent 66%),
      linear-gradient(135deg, #070d1b 0%, #0e1c38 50%, #060a14 100%)
    `,
    desktop: {
      src: "public/صور كينج تال/screenshot-2026-11-27-194159.png",
      objectPosition: "top right",
      blurMasks: [
        // 178.2K ج.م (total sales)
        { l: 38.0, t: 22.2, w: 10.6, h: 6.4, r: 7 },
        // 24 (total orders)
        { l: 56.2, t: 22.2, w: 5.0, h: 6.0, r: 6.5 },
        // 70 (total clients)
        { l: 71.5, t: 22.2, w: 5.0, h: 6.0, r: 6.5 },
        // 20 ألف (monthly target)
        { l: 21.8, t: 49.8, w: 6.6, h: 5.2, r: 6 },
      ],
    },
    phoneFront: {
      src: "public/صور كينج تال/WhatsApp Image 2026-11-27 at 7.44.23 PM (1).jpeg",
      cropTop: 4.5,
      statusBar: true,
      statusBarDark: false,
      bg: "#ffffff",
    },
    phoneBack: {
      src: "public/صور كينج تال/WhatsApp Image 2026-11-27 at 7.44.22 PM (1).jpeg",
      cropTop: 4.5,
      statusBar: true,
      statusBarDark: false,
      bg: "#f8fafc",
    },
  },
  {
    id: "king-tal-mobile",
    template: "pomu-mobile",
    bezelStyle: "dark-titanium",
    bgCss: `
      radial-gradient(54% 60% at 50% 50%, rgba(37, 99, 235, 0.38) 0%, rgba(16, 46, 120, 0.24) 46%, transparent 78%),
      radial-gradient(48% 52% at 16% 18%, rgba(96, 165, 250, 0.18) 0%, transparent 65%),
      linear-gradient(135deg, #060b18 0%, #0d1d3d 48%, #050914 100%)
    `,
    centerGlow: "rgba(59, 130, 246, 0.45)",
    phones: [
      {
        src: "public/صور كينج تال/WhatsApp Image 2026-11-27 at 7.44.22 PM.jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#f8fafc",
      },
      {
        src: "public/صور كينج تال/WhatsApp Image 2026-11-27 at 7.44.23 PM (1).jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#ffffff",
        hero: true,
      },
      {
        src: "public/صور كينج تال/WhatsApp Image 2026-11-27 at 7.44.23 PM.jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#f8fafc",
      },
      {
        src: "public/صور كينج تال/WhatsApp Image 2026-11-27 at 7.44.22 PM (1).jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#f8fafc",
      },
    ],
  },
  {
    id: "alorouba-foods",
    template: "sofiya-dual",
    chromeTheme: "light",
    bezelStyle: "dark-titanium",
    urlLabel: "aloroubafoods.com",
    bgCss: `
      radial-gradient(62% 62% at 76% 48%, rgba(212, 162, 76, 0.24) 0%, rgba(154, 20, 24, 0.22) 44%, transparent 76%),
      radial-gradient(58% 60% at 14% 86%, rgba(164, 22, 26, 0.48) 0%, transparent 68%),
      linear-gradient(135deg, #2b0608 0%, #631014 48%, #200405 100%)
    `,
    desktop: {
      src: "public/صور العروبة فودز/screenshot-2026-11-27-194508.png",
      objectPosition: "top center",
    },
    phone: {
      src: "public/صور العروبة فودز/screenshot-2026-11-27-194607.png",
      cropTop: 0,
      statusBar: true,
      statusBarDark: false,
      bg: "#ffffff",
    },
  },
  {
    id: "wael-elgendy",
    template: "sofiya-dual",
    chromeTheme: "dark",
    bezelStyle: "gold-titanium",
    urlLabel: "waelelgendy.com",
    bgCss: `
      radial-gradient(64% 64% at 72% 48%, rgba(212, 160, 23, 0.28) 0%, rgba(120, 86, 18, 0.14) 44%, transparent 74%),
      radial-gradient(54% 58% at 18% 82%, rgba(184, 134, 28, 0.2) 0%, transparent 64%),
      linear-gradient(135deg, #090806 0%, #17130b 50%, #070605 100%)
    `,
    desktop: {
      src: "public/صور وائل الجندي/screenshot-2026-11-27-194721.png",
      objectPosition: "top center",
    },
    phone: {
      src: "public/صور وائل الجندي/screenshot-2026-11-27-194750.png",
      cropTop: 0,
      statusBar: true,
      statusBarDark: true,
      bg: "#09090b",
    },
  },
  {
    id: "riaza-egypt",
    template: "sofiya-triple",
    chromeTheme: "light",
    bezelStyle: "dark-titanium",
    urlLabel: "riazaegypt.com",
    bgCss: `
      radial-gradient(62% 62% at 74% 46%, rgba(28, 128, 92, 0.28) 0%, rgba(22, 48, 96, 0.22) 48%, transparent 76%),
      radial-gradient(56% 58% at 16% 84%, rgba(30, 64, 130, 0.4) 0%, transparent 68%),
      linear-gradient(135deg, #081224 0%, #112648 50%, #07131e 100%)
    `,
    desktop: {
      src: "public/صور رياذا/screenshot-2026-11-27-194850.png",
      objectPosition: "top center",
    },
    phoneFront: {
      src: "public/صور رياذا/WhatsApp Image 2026-11-27 at 7.50.04 PM (2).jpeg",
      cropTop: 4.5,
      statusBar: true,
      statusBarDark: false,
      bg: "#ffffff",
    },
    phoneBack: {
      src: "public/صور رياذا/WhatsApp Image 2026-11-27 at 7.50.03 PM.jpeg",
      cropTop: 4.5,
      statusBar: true,
      statusBarDark: false,
      bg: "#ffffff",
    },
  },
  {
    id: "riaza-egypt-mobile",
    template: "pomu-mobile",
    bezelStyle: "dark-titanium",
    bgCss: `
      radial-gradient(54% 60% at 50% 50%, rgba(28, 132, 94, 0.34) 0%, rgba(20, 48, 98, 0.28) 46%, transparent 78%),
      radial-gradient(48% 52% at 16% 18%, rgba(56, 112, 200, 0.22) 0%, transparent 65%),
      linear-gradient(135deg, #071122 0%, #0f2546 48%, #06121c 100%)
    `,
    centerGlow: "rgba(38, 166, 122, 0.42)",
    phones: [
      {
        src: "public/صور رياذا/WhatsApp Image 2026-11-27 at 7.50.03 PM.jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#ffffff",
      },
      {
        src: "public/صور رياذا/WhatsApp Image 2026-11-27 at 7.50.04 PM (2).jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#ffffff",
        hero: true,
      },
      {
        src: "public/صور رياذا/WhatsApp Image 2026-11-27 at 7.50.04 PM.jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#ffffff",
      },
      {
        src: "public/صور رياذا/WhatsApp Image 2026-11-27 at 7.50.04 PM (1).jpeg",
        cropTop: 4.5,
        statusBar: true,
        statusBarDark: false,
        bg: "#ffffff",
      },
    ],
  },
  {
    id: "remontada-store",
    template: "desktop-layered",
    bgCss: `
      radial-gradient(62% 62% at 74% 38%, rgba(255, 106, 0, 0.3) 0%, rgba(168, 42, 12, 0.16) 46%, transparent 74%),
      radial-gradient(54% 58% at 16% 84%, rgba(235, 82, 18, 0.24) 0%, transparent 66%),
      linear-gradient(135deg, #0b0705 0%, #1e0d07 50%, #080606 100%)
    `,
    backDesktop: {
      src: "public/موقع ريمونتادات ستور للتجارة الالكترونيه/Screenshot from 2026-06-12 07-49-43.png",
      chromeTheme: "dark",
      urlLabel: "remontadastore.com/product/valorant",
      objectPosition: "top center",
    },
    frontDesktop: {
      src: "public/موقع ريمونتادات ستور للتجارة الالكترونيه/Screenshot from 2026-06-12 07-49-37.png",
      chromeTheme: "dark",
      urlLabel: "remontadastore.com",
      objectPosition: "top center",
    },
  },
];

function renderBlurMasks(masks) {
  if (!masks || !masks.length) return "";
  return masks
    .map(
      (m) => `<span class="num-blur" style="left:${m.l}%;top:${m.t}%;width:${m.w}%;height:${m.h}%;backdrop-filter:blur(${m.r ?? 6}px);-webkit-backdrop-filter:blur(${m.r ?? 6}px);"></span>`,
    )
    .join("");
}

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
    left: 72px;
    top: 228px;
    width: 1380px;
    height: 742px;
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

  .num-blur {
    position: absolute;
    border-radius: 12px;
    mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%);
    pointer-events: none;
    z-index: 6;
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
        ${renderBlurMasks(cfg.desktop.blurMasks)}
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
  const isFour = cfg.phones.length === 4;
  const slots = isFour
    ? [
        { y: 125, z: 14 },
        { y: -85, z: 30, hero: true },
        { y: 95, z: 22 },
        { y: -115, z: 16 },
      ]
    : [
        { y: 190, z: 12 },
        { y: -35, z: 18 },
        { y: 75, z: 30, hero: true },
        { y: -150, z: 22 },
        { y: 55, z: 16 },
      ];

  const rowGap = isFour ? 66 : 54;
  const phoneW = isFour ? 336 : 306;
  const phoneH = isFour ? 698 : 636;
  const heroW = isFour ? 356 : 326;
  const heroH = isFour ? 740 : 678;

  const phonesHtml = cfg.phones
    .slice(0, slots.length)
    .map((ph, i) => {
      const slot = slots[i];
      const isHero = Boolean(ph.hero ?? slot.hero);
      const uri = toDataUri(ph.src);
      return `
        <div class="fan-phone ${isHero ? "is-hero" : ""}" style="transform:translateY(${slot.y}px);z-index:${slot.z};">
          ${isHero ? `<div class="hero-halo"></div>` : ""}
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
    gap: ${rowGap}px;
    transform: rotate(-11deg);
  }

  .fan-phone {
    position: relative;
    flex-shrink: 0;
    width: ${phoneW}px;
    height: ${phoneH}px;
  }

  .fan-phone.is-hero {
    width: ${heroW}px;
    height: ${heroH}px;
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

function renderSofiyaDualHtml(cfg) {
  const desktopUri = toDataUri(cfg.desktop.src);
  const phoneUri = toDataUri(cfg.phone.src);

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

  .stage::before {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(90% 85% at 50% 48%, transparent 55%, rgba(0, 0, 0, 0.34) 100%);
    pointer-events: none;
    z-index: 2;
  }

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

  .desktop-win {
    position: absolute;
    left: 90px;
    top: 208px;
    width: 1460px;
    height: 782px;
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

  .win-dots { display: flex; align-items: center; gap: 8px; }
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

  .num-blur {
    position: absolute;
    border-radius: 12px;
    mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%);
    pointer-events: none;
    z-index: 6;
  }

  .phone {
    position: absolute;
    right: 110px;
    bottom: 78px;
    width: 382px;
    height: 780px;
    padding: 11px;
    border-radius: 52px;
    background: ${frameOuterBg};
    z-index: 30;
    box-shadow:
      -26px 28px 70px rgba(0, 0, 0, 0.62),
      0 52px 110px -15px rgba(0, 0, 0, 0.74),
      inset 0 0 0 1.5px rgba(255, 255, 255, 0.25);
  }

  .phone-inner {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 42px;
    padding: 5px;
    background: #0a0a0c;
    box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.08);
  }

  .phone-screen {
    position: relative;
    width: 100%;
    height: 100%;
    border-radius: 38px;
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

  .ios-icons { display: flex; align-items: center; gap: 5px; font-size: 10px; font-weight: 700; }
  .ios-batt {
    width: 21px; height: 10px; border-radius: 3px;
    border: 1.3px solid currentColor; padding: 1.5px; display: inline-flex;
  }
  .ios-batt-fill { width: 100%; height: 100%; border-radius: 1.5px; background: currentColor; }

  .phone-img-wrap { position: relative; flex: 1; width: 100%; overflow: hidden; }
  .phone-img-wrap img {
    position: absolute; left: 0; width: 100%;
    object-fit: cover; object-position: top center; display: block;
  }

  .island {
    position: absolute; top: 11px; left: 50%; transform: translateX(-50%);
    width: 98px; height: 24px; border-radius: 999px; background: #09090b;
    z-index: 10; display: flex; align-items: center; justify-content: flex-end; padding-right: 9px;
  }
  .island-lens {
    width: 9px; height: 9px; border-radius: 50%;
    background: radial-gradient(circle at 35% 35%, #2b3b55 0%, #0d1119 65%, #050608 100%);
    border: 1px solid rgba(255, 255, 255, 0.1);
  }
  .home-bar {
    position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%);
    width: 112px; height: 4px; border-radius: 999px;
    background: ${cfg.phone.statusBarDark ? "rgba(255, 255, 255, 0.34)" : "rgba(15, 15, 18, 0.34)"};
    z-index: 10;
  }
  .btn-vol-1, .btn-vol-2, .btn-pwr { position: absolute; background: ${frameSideBtn}; border-radius: 3px; }
  .btn-vol-1 { left: -4px; top: 128px; width: 4px; height: 42px; }
  .btn-vol-2 { left: -4px; top: 184px; width: 4px; height: 42px; }
  .btn-pwr   { right: -4px; top: 158px; width: 4px; height: 64px; }
</style>
</head>
<body>
  <div class="stage">
    <div class="glow-back"></div>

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
        ${renderBlurMasks(cfg.desktop.blurMasks)}
      </div>
    </div>

    <div class="phone">
      <span class="btn-vol-1"></span>
      <span class="btn-vol-2"></span>
      <span class="btn-pwr"></span>
      <div class="phone-inner">
        <div class="phone-screen" style="background:${cfg.phone.bg}">
          <div class="island"><span class="island-lens"></span></div>
          ${
            cfg.phone.statusBar
              ? `<div class="ios-bar" style="color:${cfg.phone.statusBarDark ? "#f5f2eb" : "#1a1a1a"};background:${cfg.phone.bg}">
                  <span>9:41</span>
                  <span class="ios-icons"><span>5G</span><span class="ios-batt"><span class="ios-batt-fill"></span></span></span>
                </div>`
              : ""
          }
          <div class="phone-img-wrap">
            <img
              src="${phoneUri}"
              alt=""
              style="top:-${cfg.phone.cropTop || 0}%;height:${100 + (cfg.phone.cropTop || 0)}%;"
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

function renderDesktopLayeredHtml(cfg) {
  const backUri = toDataUri(cfg.backDesktop.src);
  const frontUri = toDataUri(cfg.frontDesktop.src);

  const renderWindow = (winCfg, uri, cls) => {
    const dark = winCfg.chromeTheme === "dark";
    return `
      <div class="win ${cls} ${dark ? "is-dark" : "is-light"}">
        <div class="win-bar">
          <div class="win-dots">
            <span class="win-dot"></span>
            <span class="win-dot"></span>
            <span class="win-dot"></span>
          </div>
          <div class="win-url">${winCfg.urlLabel}</div>
          <div class="win-spacer"></div>
        </div>
        <div class="win-screen">
          <img
            src="${uri}"
            alt=""
            style="object-position:${winCfg.objectPosition || "top center"};${
              winCfg.cropRight
                ? `width:${(100 / (1 - winCfg.cropRight / 100)).toFixed(2)}%;max-width:none;`
                : ""
            }"
          />
          ${renderBlurMasks(winCfg.blurMasks)}
        </div>
      </div>
    `;
  };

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

  .stage::before {
    content: "";
    position: absolute;
    inset: 0;
    background: radial-gradient(90% 85% at 50% 48%, transparent 55%, rgba(0, 0, 0, 0.36) 100%);
    pointer-events: none;
    z-index: 2;
  }

  .glow-back {
    position: absolute;
    left: 14%;
    top: 10%;
    width: 72%;
    height: 78%;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 255, 255, 0.12) 0%, transparent 68%);
    filter: blur(55px);
    z-index: 1;
  }

  .win {
    position: absolute;
    border-radius: 22px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }

  .win.is-dark {
    background: #121216;
    border: 1.5px solid rgba(255, 255, 255, 0.14);
  }
  .win.is-light {
    background: #f5f5f3;
    border: 1.5px solid rgba(255, 255, 255, 0.72);
  }

  .win-back {
    right: 76px;
    top: 86px;
    width: 1260px;
    height: 679px;
    z-index: 10;
    box-shadow:
      0 42px 100px -18px rgba(0, 0, 0, 0.64),
      0 14px 36px -10px rgba(0, 0, 0, 0.42);
  }

  .win-front {
    left: 76px;
    bottom: 86px;
    width: 1360px;
    height: 730px;
    z-index: 20;
    box-shadow:
      24px 36px 96px -12px rgba(0, 0, 0, 0.7),
      0 52px 120px -20px rgba(0, 0, 0, 0.66),
      inset 0 1px 0 rgba(255, 255, 255, 0.2);
  }

  .win-bar {
    height: 42px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 18px;
  }
  .is-dark .win-bar {
    background: #16171d;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  }
  .is-light .win-bar {
    background: #efefec;
    border-bottom: 1px solid rgba(0, 0, 0, 0.07);
  }

  .win-dots { display: flex; align-items: center; gap: 8px; }
  .win-dot { width: 10.5px; height: 10.5px; border-radius: 50%; }
  .is-dark .win-dot { background: rgba(255, 255, 255, 0.16); }
  .is-light .win-dot { background: rgba(0, 0, 0, 0.16); }

  .win-url {
    height: 23px;
    min-width: 290px;
    padding: 0 20px;
    border-radius: 8px;
    font-size: 11.5px;
    font-weight: 500;
    letter-spacing: 0.02em;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .is-dark .win-url { background: rgba(255, 255, 255, 0.06); color: rgba(255, 255, 255, 0.45); }
  .is-light .win-url { background: rgba(0, 0, 0, 0.06); color: rgba(0, 0, 0, 0.45); }

  .win-spacer { width: 48px; }

  .win-screen {
    position: relative;
    flex: 1;
    width: 100%;
    overflow: hidden;
  }
  .is-dark .win-screen { background: #0a0b0f; }
  .is-light .win-screen { background: #ffffff; }

  .win-screen img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .num-blur {
    position: absolute;
    border-radius: 12px;
    mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%);
    -webkit-mask-image: radial-gradient(ellipse 50% 50% at 50% 50%, #000 72%, transparent 100%);
    pointer-events: none;
    z-index: 6;
  }
</style>
</head>
<body>
  <div class="stage">
    <div class="glow-back"></div>
    ${renderWindow(cfg.backDesktop, backUri, "win-back")}
    ${renderWindow(cfg.frontDesktop, frontUri, "win-front")}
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

    const filterIds = process.argv.slice(2);
    const targets = filterIds.length
      ? COVERS.filter((c) => filterIds.includes(c.id))
      : COVERS;

    for (const cover of targets) {
      let html;
      if (cover.template === "pomu-mobile") {
        html = renderPomuMobileHtml(cover);
      } else if (cover.template === "sofiya-dual") {
        html = renderSofiyaDualHtml(cover);
      } else if (cover.template === "desktop-layered") {
        html = renderDesktopLayeredHtml(cover);
      } else {
        html = renderSofiyaTripleHtml(cover);
      }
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
