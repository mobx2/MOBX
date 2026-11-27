import type { ThemeMode } from "@/components/ExperienceProvider";
import type { ProjectItem } from "@/data/portfolio";

interface ThemePalette {
  bgTop: string;
  bgBottom: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  borderStrong: string;
  grid: string;
  ink: string;
  inkMuted: string;
  inkSoft: string;
  accent: string;
  accentSoft: string;
  pillBg: string;
}

const PAPER_PALETTE: ThemePalette = {
  bgTop: "#F6F6F3",
  bgBottom: "#EAEAE5",
  surface: "#FFFFFF",
  surfaceAlt: "#F1F1EC",
  border: "rgba(17, 17, 17, 0.13)",
  borderStrong: "rgba(17, 17, 17, 0.28)",
  grid: "rgba(17, 17, 17, 0.055)",
  ink: "#111111",
  inkMuted: "#585852",
  inkSoft: "#2E2E2B",
  accent: "#111111",
  accentSoft: "rgba(17, 17, 17, 0.09)",
  pillBg: "rgba(255, 255, 255, 0.78)",
};

const DARK_PALETTE: ThemePalette = {
  bgTop: "#17171B",
  bgBottom: "#0F0F12",
  surface: "#1B1B20",
  surfaceAlt: "#131317",
  border: "rgba(230, 201, 148, 0.18)",
  borderStrong: "rgba(230, 201, 148, 0.42)",
  grid: "rgba(230, 201, 148, 0.065)",
  ink: "#F4F1EA",
  inkMuted: "#A59E92",
  inkSoft: "#DCD6CA",
  accent: "#E6C994",
  accentSoft: "rgba(230, 201, 148, 0.14)",
  pillBg: "rgba(18, 18, 22, 0.82)",
};

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawRegistrationMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx - size, cy);
  ctx.lineTo(cx + size, cy);
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx, cy + size);
  ctx.stroke();
  ctx.restore();
}

function drawPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  pal: ThemePalette,
  font = '500 18px "Geist Mono", ui-monospace, SFMono-Regular, monospace'
): number {
  ctx.save();
  ctx.font = font;
  const metrics = ctx.measureText(label);
  const padX = 20;
  const w = Math.ceil(metrics.width + padX * 2);
  const h = 40;

  roundRectPath(ctx, x, y, w, h, 20);
  ctx.fillStyle = pal.pillBg;
  ctx.fill();
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = pal.inkSoft;
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + padX, y + h / 2 + 1);
  ctx.restore();
  return w;
}

function drawMenuMasryBlueprint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: ThemePalette
) {
  const padX = 88;
  const topY = 190;

  // Section label
  ctx.fillStyle = pal.inkMuted;
  ctx.font = '500 18px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("ISOLATED NEXT.JS APP ROUTER GROUPS", padX, topY);

  // 4 Route Group Cards
  const cols = 4;
  const gap = 22;
  const cardW = (w - padX * 2 - gap * (cols - 1)) / cols;
  const cardH = 158;
  const cardsY = topY + 28;

  const groups = [
    { tag: "(marketing)", title: "SEO & Landing", detail: "SSR · Edge Cached" },
    { tag: "(storefront)", title: "QR Menu & Cart", detail: "Tenant Slug Routing" },
    { tag: "(owner)", title: "Restaurant Admin", detail: "Recharts · Orders" },
    { tag: "(super-admin)", title: "Platform Portal", detail: "Multi-Tenant Control" },
  ];

  groups.forEach((g, i) => {
    const cx = padX + i * (cardW + gap);
    roundRectPath(ctx, cx, cardsY, cardW, cardH, 18);
    ctx.fillStyle = pal.surface;
    ctx.fill();
    ctx.strokeStyle = i === 2 ? pal.borderStrong : pal.border;
    ctx.lineWidth = i === 2 ? 2 : 1.5;
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.font = '600 16px "Geist Mono", ui-monospace, monospace';
    ctx.fillText(g.tag, cx + 22, cardsY + 38);

    ctx.fillStyle = pal.ink;
    ctx.font = '500 24px "Uncut Sans", -apple-system, sans-serif';
    ctx.fillText(g.title, cx + 22, cardsY + 82);

    ctx.fillStyle = pal.inkMuted;
    ctx.font = '400 16px "Geist Mono", ui-monospace, monospace';
    ctx.fillText(g.detail, cx + 22, cardsY + 124);
  });

  // Connector bus down to Data + Analytics row
  const midY = cardsY + cardH + 34;
  ctx.save();
  ctx.strokeStyle = pal.borderStrong;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 5]);
  for (let i = 0; i < cols; i++) {
    const lx = padX + i * (cardW + gap) + cardW / 2;
    ctx.beginPath();
    ctx.moveTo(lx, cardsY + cardH);
    ctx.lineTo(lx, midY + 18);
    ctx.stroke();
  }
  ctx.restore();

  // Lower split panels: Left = Server Actions + Zod Schema | Right = Recharts Analytics Preview
  const lowerY = midY + 18;
  const lowerH = h - lowerY - 146;
  const leftW = (w - padX * 2 - 28) * 0.48;
  const rightW = w - padX * 2 - 28 - leftW;
  const rightX = padX + leftW + 28;

  // Left panel
  roundRectPath(ctx, padX, lowerY, leftW, lowerH, 20);
  ctx.fillStyle = pal.surface;
  ctx.fill();
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = pal.inkMuted;
  ctx.font = '500 16px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("VALIDATION & DATA PIPELINE", padX + 28, lowerY + 40);

  const rows = [
    ["Mutations", "Next.js Server Actions + RLS"],
    ["Forms", "React Hook Form + Zod Schemas"],
    ["Client Sync", "TanStack Query Optimistic Cache"],
    ["Onboarding", "Guided Multi-Step Tenant Wizard"],
  ];
  rows.forEach(([k, v], idx) => {
    const ry = lowerY + 86 + idx * 52;
    ctx.fillStyle = pal.inkMuted;
    ctx.font = '500 16px "Geist Mono", ui-monospace, monospace';
    ctx.fillText(k.toUpperCase(), padX + 28, ry);
    ctx.fillStyle = pal.ink;
    ctx.font = '500 20px "Uncut Sans", -apple-system, sans-serif';
    ctx.fillText(v, padX + 180, ry);
    if (idx < rows.length - 1) {
      ctx.strokeStyle = pal.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padX + 28, ry + 20);
      ctx.lineTo(padX + leftW - 28, ry + 20);
      ctx.stroke();
    }
  });

  // Right panel: Recharts-style bar + trend preview
  roundRectPath(ctx, rightX, lowerY, rightW, lowerH, 20);
  ctx.fillStyle = pal.surface;
  ctx.fill();
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = pal.inkMuted;
  ctx.font = '500 16px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("OWNER ANALYTICS · RECHARTS TELEMETRY", rightX + 28, lowerY + 40);

  const barHeights = [0.38, 0.56, 0.49, 0.72, 0.64, 0.86, 0.78, 0.94, 0.82, 0.98];
  const chartX = rightX + 34;
  const chartY = lowerY + 86;
  const chartW = rightW - 68;
  const chartH = lowerH - 122;
  const barGap = 14;
  const barW = (chartW - barGap * (barHeights.length - 1)) / barHeights.length;

  // Baseline grid
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1;
  for (let g = 0; g < 3; g++) {
    const gy = chartY + (chartH * g) / 2;
    ctx.beginPath();
    ctx.moveTo(chartX, gy);
    ctx.lineTo(chartX + chartW, gy);
    ctx.stroke();
  }

  barHeights.forEach((bh, i) => {
    const bx = chartX + i * (barW + barGap);
    const actualH = chartH * bh;
    const by = chartY + chartH - actualH;
    roundRectPath(ctx, bx, by, barW, actualH, 6);
    ctx.fillStyle = i >= 7 ? pal.accent : pal.accentSoft;
    ctx.fill();
  });
}

function drawKingTalBlueprint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: ThemePalette
) {
  const padX = 88;
  const topY = 188;

  // Monorepo Root Node
  const rootW = 680;
  const rootH = 112;
  const rootX = (w - rootW) / 2;
  roundRectPath(ctx, rootX, topY, rootW, rootH, 20);
  ctx.fillStyle = pal.surface;
  ctx.fill();
  ctx.strokeStyle = pal.borderStrong;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.font = '600 17px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.fillText("TYPESCRIPT MONOREPO · SHARED SUPABASE SSR TYPES", w / 2, topY + 40);
  ctx.fillStyle = pal.ink;
  ctx.font = '500 26px "Uncut Sans", -apple-system, sans-serif';
  ctx.fillText("packages/database  →  Single Source of Truth", w / 2, topY + 80);
  ctx.textAlign = "left";

  // Branch lines
  const branchTop = topY + rootH;
  const branchMid = branchTop + 42;
  const cardsY = branchMid + 34;
  const cols = 3;
  const gap = 26;
  const cardW = (w - padX * 2 - gap * (cols - 1)) / cols;
  const cardH = h - cardsY - 146;

  ctx.save();
  ctx.strokeStyle = pal.borderStrong;
  ctx.lineWidth = 1.75;
  ctx.beginPath();
  ctx.moveTo(w / 2, branchTop);
  ctx.lineTo(w / 2, branchMid);
  ctx.moveTo(padX + cardW / 2, branchMid);
  ctx.lineTo(w - padX - cardW / 2, branchMid);
  for (let i = 0; i < cols; i++) {
    const cx = padX + i * (cardW + gap) + cardW / 2;
    ctx.moveTo(cx, branchMid);
    ctx.lineTo(cx, cardsY);
  }
  ctx.stroke();
  ctx.restore();

  const apps = [
    {
      pkg: "apps/web",
      title: "Next.js Storefront",
      items: [
        "SSR Product Catalog",
        "Shared Typed Queries",
        "Cart & Checkout State",
        "Responsive Viewport UI",
      ],
      visual: "wave",
    },
    {
      pkg: "apps/mobile",
      title: "Expo Companion App",
      items: [
        "React Native + Expo",
        "WhatsApp OTP Verification",
        "Supabase Session Sync",
        "Live Order Tracking",
      ],
      visual: "otp",
    },
    {
      pkg: "apps/admin",
      title: "Operations Suite",
      items: [
        "ApexCharts Revenue Metrics",
        "FullCalendar Scheduling",
        "Drag & Drop Media Sorting",
        "Role-Guarded Actions",
      ],
      visual: "calendar",
    },
  ] as const;

  apps.forEach((app, i) => {
    const cx = padX + i * (cardW + gap);
    roundRectPath(ctx, cx, cardsY, cardW, cardH, 20);
    ctx.fillStyle = pal.surface;
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = pal.accent;
    ctx.font = '600 16px "Geist Mono", ui-monospace, monospace';
    ctx.fillText(app.pkg, cx + 26, cardsY + 42);

    ctx.fillStyle = pal.ink;
    ctx.font = '500 26px "Uncut Sans", -apple-system, sans-serif';
    ctx.fillText(app.title, cx + 26, cardsY + 84);

    app.items.forEach((item, idx) => {
      const iy = cardsY + 132 + idx * 36;
      ctx.fillStyle = pal.accent;
      ctx.beginPath();
      ctx.arc(cx + 32, iy - 5, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = pal.inkSoft;
      ctx.font = '400 19px "Uncut Sans", -apple-system, sans-serif';
      ctx.fillText(item, cx + 48, iy);
    });

    // Mini bespoke schematic widget at bottom of each card
    const boxX = cx + 26;
    const boxY = cardsY + cardH - 132;
    const boxW = cardW - 52;
    const boxH = 104;
    roundRectPath(ctx, boxX, boxY, boxW, boxH, 12);
    ctx.fillStyle = pal.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1;
    ctx.stroke();

    if (app.visual === "wave") {
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const px = boxX + 18 + (s / 24) * (boxW - 36);
        const py =
          boxY +
          boxH * 0.56 -
          Math.sin(s * 0.45) * 18 -
          (s / 24) * 20;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else if (app.visual === "otp") {
      const digits = ["4", "8", "1", "9"];
      const dw = 46;
      const dGap = 14;
      const startX = boxX + (boxW - (dw * 4 + dGap * 3)) / 2;
      digits.forEach((d, di) => {
        const dx = startX + di * (dw + dGap);
        roundRectPath(ctx, dx, boxY + 24, dw, 56, 10);
        ctx.fillStyle = pal.surface;
        ctx.fill();
        ctx.strokeStyle = pal.borderStrong;
        ctx.stroke();
        ctx.fillStyle = pal.ink;
        ctx.font = '600 22px "Geist Mono", ui-monospace, monospace';
        ctx.textAlign = "center";
        ctx.fillText(d, dx + dw / 2, boxY + 59);
      });
      ctx.textAlign = "left";
    } else {
      // Mini calendar / drag grid
      const cellW = (boxW - 44) / 5;
      const cellH = 26;
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 5; c++) {
          const rx = boxX + 14 + c * (cellW + 4);
          const ry = boxY + 20 + r * (cellH + 8);
          roundRectPath(ctx, rx, ry, cellW, cellH, 6);
          ctx.fillStyle =
            (r === 0 && c === 2) || (r === 1 && c === 3)
              ? pal.accent
              : pal.accentSoft;
          ctx.fill();
        }
      }
    }
  });
}

function drawAloroubaBlueprint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pal: ThemePalette
) {
  const padX = 88;
  const topY = 190;
  const colGap = 30;
  const leftW = (w - padX * 2 - colGap) * 0.54;
  const rightW = w - padX * 2 - colGap - leftW;
  const rightX = padX + leftW + colGap;
  const panelH = h - topY - 146;

  // Left: Arabic RTL Storefront Wireframe
  roundRectPath(ctx, padX, topY, leftW, panelH, 22);
  ctx.fillStyle = pal.surface;
  ctx.fill();
  ctx.strokeStyle = pal.borderStrong;
  ctx.lineWidth = 1.75;
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.font = '600 16px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("DIR='RTL' · NEXT.JS APP ROUTER STOREFRONT", padX + 30, topY + 44);

  // Simulated RTL Hero Banner inside frame
  const heroX = padX + 30;
  const heroY = topY + 72;
  const heroW = leftW - 60;
  const heroH = 180;
  roundRectPath(ctx, heroX, heroY, heroW, heroH, 16);
  ctx.fillStyle = pal.surfaceAlt;
  ctx.fill();
  ctx.strokeStyle = pal.border;
  ctx.stroke();

  // RTL alignment blocks (right-aligned text bars + left media slot)
  roundRectPath(ctx, heroX + 24, heroY + 24, 190, 132, 12);
  ctx.fillStyle = pal.accentSoft;
  ctx.fill();

  const barWidths = [240, 320, 270, 150];
  barWidths.forEach((bw, idx) => {
    const bx = heroX + heroW - 28 - bw;
    const by = heroY + 34 + idx * 30;
    roundRectPath(ctx, bx, by, bw, idx === 0 ? 18 : 12, 6);
    ctx.fillStyle = idx === 0 ? pal.accent : pal.borderStrong;
    ctx.fill();
  });

  // Wholesale / Retail Catalog Grid
  const gridY = heroY + heroH + 26;
  const cardGap = 18;
  const itemW = (heroW - cardGap * 2) / 3;
  const itemH = panelH - (gridY - topY) - 34;

  const tiers = ["WHOLESALE", "RETAIL", "BLOG + SEO"];
  tiers.forEach((label, i) => {
    const ix = heroX + i * (itemW + cardGap);
    roundRectPath(ctx, ix, gridY, itemW, itemH, 14);
    ctx.fillStyle = pal.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = pal.border;
    ctx.stroke();

    ctx.fillStyle = pal.inkMuted;
    ctx.font = '600 14px "Geist Mono", ui-monospace, monospace';
    ctx.fillText(label, ix + 18, gridY + 34);

    roundRectPath(ctx, ix + 18, gridY + 56, itemW - 36, itemH - 96, 10);
    ctx.fillStyle = pal.accentSoft;
    ctx.fill();
  });

  // Right column stacked: Top = Cloudflare R2 Pipeline | Bottom = React + Vite Admin
  const topBoxH = (panelH - 26) * 0.48;
  const botBoxH = panelH - 26 - topBoxH;
  const botY = topY + topBoxH + 26;

  roundRectPath(ctx, rightX, topY, rightW, topBoxH, 22);
  ctx.fillStyle = pal.surface;
  ctx.fill();
  ctx.strokeStyle = pal.border;
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.font = '600 16px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("CLOUDFLARE R2 MEDIA PIPELINE", rightX + 28, topY + 44);

  const stages = ["Upload", "Optimize", "Edge R2 CDN", "JSON-LD"];
  const nodeW = (rightW - 56 - 36) / 4;
  stages.forEach((st, idx) => {
    const nx = rightX + 28 + idx * (nodeW + 12);
    const ny = topY + 88;
    roundRectPath(ctx, nx, ny, nodeW, 92, 14);
    ctx.fillStyle = pal.surfaceAlt;
    ctx.fill();
    ctx.strokeStyle = idx === 2 ? pal.borderStrong : pal.border;
    ctx.stroke();

    ctx.fillStyle = pal.ink;
    ctx.font = '500 16px "Geist Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.fillText(st, nx + nodeW / 2, ny + 52);
  });
  ctx.textAlign = "left";

  ctx.fillStyle = pal.inkMuted;
  ctx.font = '400 18px "Uncut Sans", -apple-system, sans-serif';
  ctx.fillText(
    "Zero-egress object storage & structured schema metadata",
    rightX + 28,
    topY + topBoxH - 36
  );

  // Bottom Right: React + Vite Operations Admin
  roundRectPath(ctx, rightX, botY, rightW, botBoxH, 22);
  ctx.fillStyle = pal.surface;
  ctx.fill();
  ctx.strokeStyle = pal.border;
  ctx.stroke();

  ctx.fillStyle = pal.accent;
  ctx.font = '600 16px "Geist Mono", ui-monospace, monospace';
  ctx.fillText("REACT + VITE OPERATIONS ADMIN", rightX + 28, botY + 44);

  const metrics = [
    ["Catalog", "Bilingual Product & Pricing Matrix"],
    ["Orders", "Wholesale & Retail Fulfillment Queue"],
    ["Editorial", "Integrated Blog & SEO Publishing"],
  ];
  metrics.forEach(([k, v], idx) => {
    const my = botY + 94 + idx * 54;
    ctx.fillStyle = pal.inkMuted;
    ctx.font = '500 15px "Geist Mono", ui-monospace, monospace';
    ctx.fillText(k.toUpperCase(), rightX + 28, my);
    ctx.fillStyle = pal.ink;
    ctx.font = '500 19px "Uncut Sans", -apple-system, sans-serif';
    ctx.fillText(v, rightX + 148, my);
  });
}

export function renderArchitectureCanvas(
  project: ProjectItem,
  theme: ThemeMode,
  indexLabel: string
): HTMLCanvasElement {
  const width = 1600;
  const height = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const pal = theme === "dark" ? DARK_PALETTE : PAPER_PALETTE;

  // Base gradient background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, pal.bgTop);
  grad.addColorStop(1, pal.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Architectural blueprint grid
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = 1;
  const step = 48;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Corner registration marks
  drawRegistrationMark(ctx, 44, 44, 10, pal.borderStrong);
  drawRegistrationMark(ctx, width - 44, 44, 10, pal.borderStrong);
  drawRegistrationMark(ctx, 44, height - 44, 10, pal.borderStrong);
  drawRegistrationMark(ctx, width - 44, height - 44, 10, pal.borderStrong);

  // Header bar
  const padX = 88;
  const eyebrowMap: Record<string, string> = {
    menumasry: "MULTI-TENANT SAAS ARCHITECTURE",
    "king-tal": "TYPESCRIPT MONOREPO · WEB & MOBILE",
    "alorouba-foods": "ARABIC RTL COMMERCE + R2 MEDIA",
  };

  ctx.fillStyle = pal.inkMuted;
  ctx.font = '500 20px "Geist Mono", ui-monospace, monospace';
  ctx.fillText(eyebrowMap[project.id] ?? project.subtitle.toUpperCase(), padX, 92);

  ctx.fillStyle = pal.ink;
  ctx.font = '400 44px "Uncut Sans", -apple-system, sans-serif';
  ctx.fillText(project.title.toUpperCase(), padX, 144);

  // Index badge on top right
  const badgeW = 148;
  const badgeH = 44;
  roundRectPath(ctx, width - padX - badgeW, 66, badgeW, badgeH, 22);
  ctx.fillStyle = pal.pillBg;
  ctx.fill();
  ctx.strokeStyle = pal.borderStrong;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = pal.ink;
  ctx.font = '500 20px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(indexLabel, width - padX - badgeW / 2, 89);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Divider line under header
  ctx.strokeStyle = pal.border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(padX, 166);
  ctx.lineTo(width - padX, 166);
  ctx.stroke();

  // Bespoke middle architecture schematic
  if (project.id === "menumasry") {
    drawMenuMasryBlueprint(ctx, width, height, pal);
  } else if (project.id === "king-tal") {
    drawKingTalBlueprint(ctx, width, height, pal);
  } else {
    drawAloroubaBlueprint(ctx, width, height, pal);
  }

  // Bottom stack pills + spec label
  let px = padX;
  const py = height - 104;
  for (const tech of project.stack.slice(0, 6)) {
    const pw = drawPill(ctx, px, py, tech.toUpperCase(), pal);
    px += pw + 12;
  }

  ctx.fillStyle = pal.inkMuted;
  ctx.font = '500 17px "Geist Mono", ui-monospace, monospace';
  ctx.textAlign = "right";
  ctx.fillText("PRODUCTION ARCHITECTURE SPECIFICATION", width - padX, height - 76);
  ctx.textAlign = "left";

  return canvas;
}
