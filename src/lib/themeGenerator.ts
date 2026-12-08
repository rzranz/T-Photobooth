import type { CustomThemeSpec, FrameGeometry, ThemeOrnament, ThemePattern } from "../types/booth";
import { fitTitleFontSize, formatDateStamp, roundedRectPath } from "./frames";

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

interface KeywordPreset {
  keywords: string[];
  bgColors: [string, string, string];
  pattern: ThemePattern;
  ornament: ThemeOrnament;
  textColor: string;
  accentColor: string;
  slotBorderColor: string;
  slotRadius: number;
  badgeText: string;
  isDark: boolean;
}

const PRESET_RULES: KeywordPreset[] = [
  {
    keywords: ["pink", "coquette", "love", "strawberry", "barbie", "cute", "ribbon", "isaa"],
    bgColors: ["#FFF1F5", "#FCE7F3", "#FBCFE8"],
    pattern: "dots",
    ornament: "hearts",
    textColor: "#831843",
    accentColor: "#EC4899",
    slotBorderColor: "#FFFFFF",
    slotRadius: 20,
    badgeText: "SWEET STUDIO",
    isDark: false,
  },
  {
    keywords: ["wanted", "one piece", "pirate", "kraft", "vintage", "retro", "paper"],
    bgColors: ["#EED9B7", "#DFC296", "#D4B07A"],
    pattern: "poster",
    ornament: "wanted-lines",
    textColor: "#2C1810",
    accentColor: "#7C2D12",
    slotBorderColor: "#3E2723",
    slotRadius: 2,
    badgeText: "DEAD OR ALIVE",
    isDark: false,
  },
  {
    keywords: ["wave", "ocean", "sea", "sky", "blue", "lany", "cloud", "hindia", "earth"],
    bgColors: ["#EFF6FF", "#DBEAFE", "#BFDBFE"],
    pattern: "waves",
    ornament: "sparkles",
    textColor: "#1E3A8A",
    accentColor: "#2563EB",
    slotBorderColor: "#FFFFFF",
    slotRadius: 14,
    badgeText: "BLUE HOUR",
    isDark: false,
  },
  {
    keywords: ["f1", "racing", "ferrari", "red", "sport", "gp", "paddock"],
    bgColors: ["#0E0E12", "#18181B", "#27272A"],
    pattern: "stripes",
    ornament: "stars",
    textColor: "#FAFAFA",
    accentColor: "#E10600",
    slotBorderColor: "#E10600",
    slotRadius: 4,
    badgeText: "POLE POSITION",
    isDark: true,
  },
  {
    keywords: ["concert", "1975", "indie", "music", "cas", "noir", "dark", "arctic", "rock"],
    bgColors: ["#09090B", "#18181B", "#1E1B4B"],
    pattern: "grid",
    ornament: "sparkles",
    textColor: "#FAFAFA",
    accentColor: "#A78BFA",
    slotBorderColor: "rgba(255,255,255,0.28)",
    slotRadius: 4,
    badgeText: "LIVE TOUR",
    isDark: true,
  },
  {
    keywords: ["cyber", "neon", "purple", "galaxy", "y2k", "arcade", "pixel", "pop"],
    bgColors: ["#1E1B4B", "#312E81", "#4C1D95"],
    pattern: "grid",
    ornament: "stars",
    textColor: "#F5F3FF",
    accentColor: "#F472B6",
    slotBorderColor: "#C084FC",
    slotRadius: 12,
    badgeText: "NEON WAVE",
    isDark: true,
  },
  {
    keywords: ["matcha", "green", "sage", "cafe", "tea", "nature", "forest"],
    bgColors: ["#F2F7F0", "#DCFCE7", "#ECFDF5"],
    pattern: "dots",
    ornament: "tape",
    textColor: "#14532D",
    accentColor: "#16A34A",
    slotBorderColor: "#FFFFFF",
    slotRadius: 18,
    badgeText: "CAFE CLUB",
    isDark: false,
  },
  {
    keywords: ["sunset", "summer", "beach", "orange", "peach", "golden", "sun"],
    bgColors: ["#FFF7ED", "#FFEDD5", "#FECDD3"],
    pattern: "waves",
    ornament: "sparkles",
    textColor: "#7C2D12",
    accentColor: "#EA580C",
    slotBorderColor: "#FFFFFF",
    slotRadius: 16,
    badgeText: "GOLDEN HOUR",
    isDark: false,
  },
];

const PATTERNS: ThemePattern[] = ["gradient", "grid", "dots", "stripes", "waves", "poster"];
const ORNAMENTS: ThemeOrnament[] = ["sparkles", "hearts", "stars", "tape"];

export function generateThemeFromPrompt(
  rawPrompt: string,
  variation = 0,
  existingBgDataUrl?: string | null
): CustomThemeSpec {
  const prompt = rawPrompt.trim() || "Studio Aesthetic";
  const lower = prompt.toLowerCase();

  const matched = PRESET_RULES.find((rule) =>
    rule.keywords.some((kw) => lower.includes(kw))
  );

  if (matched && variation === 0) {
    return {
      prompt,
      name: prompt.slice(0, 22),
      ...matched,
      customBgDataUrl: existingBgDataUrl ?? null,
    };
  }

  // Deterministic procedural color harmony for any arbitrary prompt or variation
  const h = hashString(`${lower}:${variation}`);
  const hue = h % 360;
  const hue2 = (hue + 28 + (h % 24)) % 360;
  const isDark = h % 3 === 0;

  const bgColors: [string, string, string] = isDark
    ? [
        `hsl(${hue}, 38%, 10%)`,
        `hsl(${hue2}, 42%, 15%)`,
        `hsl(${hue}, 34%, 12%)`,
      ]
    : [
        `hsl(${hue}, 80%, 96%)`,
        `hsl(${hue2}, 76%, 92%)`,
        `hsl(${hue}, 70%, 94%)`,
      ];

  const textColor = isDark ? "#FAFAFA" : `hsl(${hue}, 48%, 18%)`;
  const accentColor = isDark ? `hsl(${hue2}, 86%, 68%)` : `hsl(${hue}, 78%, 46%)`;
  const slotBorderColor = isDark ? "rgba(255,255,255,0.28)" : "#FFFFFF";
  const pattern = matched ? matched.pattern : PATTERNS[h % PATTERNS.length];
  const ornament = matched ? matched.ornament : ORNAMENTS[(h >> 3) % ORNAMENTS.length];
  const slotRadius = [4, 12, 18, 22][(h >> 5) % 4];

  return {
    prompt,
    name: prompt.slice(0, 22),
    bgColors,
    pattern,
    ornament,
    textColor,
    accentColor,
    slotBorderColor,
    slotRadius,
    badgeText: prompt.toUpperCase().slice(0, 16),
    isDark,
    customBgDataUrl: existingBgDataUrl ?? null,
  };
}

function drawTinyHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  const s = size * 0.5;
  ctx.moveTo(cx, cy + s * 0.9);
  ctx.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.8, cy - s * 1.3, cx, cy - s * 0.4);
  ctx.bezierCurveTo(cx + s * 0.8, cy - s * 1.3, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.9);
  ctx.fill();
  ctx.restore();
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, color: string) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.3;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCustomThemeBackground(
  ctx: CanvasRenderingContext2D,
  theme: CustomThemeSpec,
  geom: FrameGeometry,
  bgImage: HTMLImageElement | null
): void {
  const { width: w, height: h } = geom;

  if (bgImage) {
    // Aspect-cover fill matching exact photo strip dimensions
    const imgAspect = bgImage.naturalWidth / bgImage.naturalHeight;
    const canvasAspect = w / h;
    let sx = 0;
    let sy = 0;
    let sw = bgImage.naturalWidth;
    let sh = bgImage.naturalHeight;

    if (imgAspect > canvasAspect) {
      sw = bgImage.naturalHeight * canvasAspect;
      sx = (bgImage.naturalWidth - sw) / 2;
    } else {
      sh = bgImage.naturalWidth / canvasAspect;
      sy = (bgImage.naturalHeight - sh) / 2;
    }
    ctx.drawImage(bgImage, sx, sy, sw, sh, 0, 0, w, h);
    return;
  }

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, theme.bgColors[0]);
  grad.addColorStop(0.5, theme.bgColors[1]);
  grad.addColorStop(1, theme.bgColors[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  if (theme.pattern === "grid") {
    ctx.strokeStyle = theme.isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
    ctx.lineWidth = 1;
    for (let x = 32; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (theme.pattern === "dots") {
    ctx.fillStyle = theme.accentColor;
    ctx.globalAlpha = 0.16;
    for (let y = 28; y < h; y += 44) {
      for (let x = (y % 88 === 28 ? 24 : 46); x < w; x += 44) {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (theme.pattern === "stripes") {
    ctx.fillStyle = theme.accentColor;
    ctx.globalAlpha = 0.12;
    for (let i = -h; i < w + h; i += 48) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 18, 0);
      ctx.lineTo(i + 18 + h, h);
      ctx.lineTo(i + h, h);
      ctx.closePath();
      ctx.fill();
    }
  } else if (theme.pattern === "waves") {
    ctx.strokeStyle = theme.accentColor;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = 3;
    for (let y = 60; y < h; y += 90) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 24) {
        const wy = y + Math.sin(x * 0.015 + y) * 14;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }
  } else if (theme.pattern === "poster") {
    ctx.strokeStyle = theme.textColor;
    ctx.globalAlpha = 0.85;
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, w - 36, h - 36);
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, w - 60, h - 60);
  }
  ctx.restore();
}

export function drawCustomThemeForeground(
  ctx: CanvasRenderingContext2D,
  theme: CustomThemeSpec,
  geom: FrameGeometry,
  titleText: string,
  showDate: boolean
): void {
  const { width: w, height: h, padX, padBottom, slotRects } = geom;
  const cleanTitle = (titleText.trim() || theme.prompt || "TPHOTOBOOTH").toUpperCase();
  const dateStr = formatDateStamp();
  const footerTop = h - padBottom;

  ctx.save();
  ctx.textBaseline = "middle";

  // Slot borders + optional tape
  for (const s of slotRects) {
    ctx.strokeStyle = theme.slotBorderColor;
    ctx.lineWidth = 4;
    roundedRectPath(ctx, s.x, s.y, s.w, s.h, theme.slotRadius);
    ctx.stroke();

    if (theme.ornament === "tape") {
      ctx.save();
      ctx.fillStyle = "rgba(255, 255, 255, 0.68)";
      ctx.translate(s.x + s.w / 2, s.y);
      ctx.rotate(-0.04);
      ctx.fillRect(-38, -10, 76, 20);
      ctx.restore();
    }
  }

  // Top badge or wanted header
  if (theme.ornament === "wanted-lines") {
    ctx.fillStyle = theme.textColor;
    ctx.textAlign = "center";
    ctx.font = `900 32px "Poppins", sans-serif`;
    ctx.fillText("WANTED", w / 2, 52);
  } else {
    ctx.fillStyle = theme.accentColor;
    ctx.textAlign = "center";
    ctx.font = `700 13px "Poppins", sans-serif`;
    ctx.fillText(`✦  ${theme.badgeText}  ✦`, w / 2, 34);
  }

  // Title & Date
  const maxW = w - padX * 2 - 64;
  const titleSize = fitTitleFontSize(ctx, cleanTitle, maxW, 36, 18, 900);
  const titleY = footerTop + (showDate ? padBottom * 0.4 : padBottom * 0.5);

  ctx.fillStyle = theme.textColor;
  ctx.textAlign = "center";
  ctx.font = `900 ${titleSize}px "Poppins", sans-serif`;
  ctx.fillText(cleanTitle, w / 2, titleY);

  if (theme.ornament === "hearts") {
    drawTinyHeart(ctx, padX + 20, titleY, 16, theme.accentColor);
    drawTinyHeart(ctx, w - padX - 20, titleY, 16, theme.accentColor);
  } else if (theme.ornament === "sparkles" || theme.ornament === "stars") {
    drawSparkle(ctx, padX + 20, titleY, 12, theme.accentColor);
    drawSparkle(ctx, w - padX - 20, titleY, 12, theme.accentColor);
  }

  if (showDate) {
    ctx.fillStyle = theme.accentColor;
    ctx.font = `600 14px "Poppins", sans-serif`;
    ctx.fillText(dateStr, w / 2, footerTop + padBottom * 0.7);
  }

  ctx.restore();
}
