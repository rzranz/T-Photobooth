import type {
  FrameGeometry,
  FrameId,
  FrameMeta,
  LayoutId,
  LayoutMeta,
  SlotRect,
} from "../types/booth";

export const LAYOUT_CATALOG: LayoutMeta[] = [
  {
    id: "strip-4",
    name: "4-Cut Strip",
    subtitle: "1×4 Classic",
    slotCount: 4,
    cols: 1,
    rows: 4,
    aspectRatio: 4 / 3,
    canvasWidth: 820,
    gap: 28,
  },
  {
    id: "grid-2x2",
    name: "2×2 Grid",
    subtitle: "4-Shot Square",
    slotCount: 4,
    cols: 2,
    rows: 2,
    aspectRatio: 1,
    canvasWidth: 1200,
    gap: 28,
  },
  {
    id: "duo-2",
    name: "Duo 2-Cut",
    subtitle: "1×2 Vertical",
    slotCount: 2,
    cols: 1,
    rows: 2,
    aspectRatio: 4 / 3,
    canvasWidth: 820,
    gap: 28,
  },
  {
    id: "polaroid-1",
    name: "Single Polaroid",
    subtitle: "1×1 Portrait 4:5",
    slotCount: 1,
    cols: 1,
    rows: 1,
    aspectRatio: 4 / 5,
    canvasWidth: 960,
    gap: 0,
  },
];

export const FRAME_CATALOG: FrameMeta[] = [
  {
    id: "studio-obsidian",
    name: "Studio Obsidian",
    category: "minimal",
    swatch: "#111113",
    slotRadius: 6,
    isDark: true,
  },
  {
    id: "alabaster-minimal",
    name: "Alabaster Pure",
    category: "minimal",
    swatch: "#F7F6F2",
    slotRadius: 4,
    isDark: false,
  },
  {
    id: "film-35mm",
    name: "Analog 35mm",
    category: "analog",
    swatch: "#0A0A0B",
    slotRadius: 4,
    isDark: true,
  },
  {
    id: "editorial-poster",
    name: "Editorial Cover",
    category: "editorial",
    swatch: "#EFECE6",
    slotRadius: 0,
    isDark: false,
  },
  {
    id: "brutalist-butter",
    name: "Brutalist Ink",
    category: "editorial",
    swatch: "#F4EBD0",
    slotRadius: 0,
    isDark: false,
  },
  {
    id: "pastel-aura",
    name: "Pastel Aura",
    category: "minimal",
    swatch: "linear-gradient(135deg, #FCE7F3 0%, #E0E7FF 50%, #ECFDF5 100%)",
    slotRadius: 24,
    isDark: false,
  },
  {
    id: "wedding-ivory",
    name: "Wedding Ivory",
    category: "event",
    swatch: "#FBF9F4",
    slotRadius: 2,
    isDark: false,
  },
  {
    id: "graduation-bold",
    name: "Graduation Bold",
    category: "event",
    swatch: "#141418",
    slotRadius: 4,
    isDark: true,
  },
  {
    id: "y2k-chrome",
    name: "Chrome Y2K",
    category: "editorial",
    swatch: "linear-gradient(135deg, #F4F4F5 0%, #D4D4D8 45%, #A1A1AA 100%)",
    slotRadius: 18,
    isDark: false,
  },
  {
    id: "architect-grid",
    name: "Architect Grid",
    category: "minimal",
    swatch: "#F4F4F5",
    slotRadius: 0,
    isDark: false,
  },
];

export function getLayoutMeta(layoutId: LayoutId): LayoutMeta {
  return LAYOUT_CATALOG.find((l) => l.id === layoutId) ?? LAYOUT_CATALOG[0];
}

export function getFrameMeta(frameId: FrameId): FrameMeta {
  return FRAME_CATALOG.find((f) => f.id === frameId) ?? FRAME_CATALOG[0];
}

export function computeGeometry(layoutId: LayoutId, frameId: FrameId): FrameGeometry {
  const layout = getLayoutMeta(layoutId);
  const width = layout.canvasWidth;
  const gap = layout.gap;

  let padX = 52;
  let padTop = 56;
  let padBottom = 168;

  if (frameId === "film-35mm") {
    padX = 96; // Includes 48px sprocket margin on each side
    padTop = 64;
    padBottom = 148;
  } else if (frameId === "editorial-poster") {
    padX = 56;
    padTop = 176; // 120px header + 56px base
    padBottom = 132;
  } else if (frameId === "wedding-ivory") {
    padX = 64;
    padTop = 132;
    padBottom = 176;
  } else if (frameId === "graduation-bold") {
    padX = 56;
    padTop = 128;
    padBottom = 176;
  } else if (frameId === "brutalist-butter") {
    padX = 52;
    padTop = 52;
    padBottom = 172;
  } else if (layoutId === "polaroid-1") {
    padX = 64;
    padTop = 64;
    padBottom = 210;
  }

  const innerW = width - padX * 2;
  const slotW = Math.round((innerW - gap * (layout.cols - 1)) / layout.cols);
  const slotH = Math.round(slotW / layout.aspectRatio);

  const slotRects: SlotRect[] = [];
  for (let r = 0; r < layout.rows; r++) {
    for (let c = 0; c < layout.cols; c++) {
      slotRects.push({
        x: padX + c * (slotW + gap),
        y: padTop + r * (slotH + gap),
        w: slotW,
        h: slotH,
      });
    }
  }

  const contentBottom = padTop + layout.rows * slotH + (layout.rows - 1) * gap;
  const height = contentBottom + padBottom;

  return {
    width,
    height,
    padX,
    padTop,
    padBottom,
    gap,
    slotRects,
  };
}

export function fitTitleFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  baseSize: number,
  minSize: number,
  weight: number | string = 800
): number {
  let size = baseSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px "Poppins", sans-serif`;
    if (ctx.measureText(text).width <= maxWidth) {
      return size;
    }
    size -= 2;
  }
  return minSize;
}

export function formatDateStamp(date = new Date()): string {
  const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
  const dd = String(date.getDate()).padStart(2, "0");
  const mmm = months[date.getMonth()];
  const yyyy = date.getFullYear();
  return `${dd} ${mmm} ${yyyy}`;
}

export function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  if (radius <= 0) {
    ctx.rect(x, y, w, h);
    return;
  }
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
): void {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = cx + Math.cos(angle) * rad;
    const py = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFrameBackground(
  ctx: CanvasRenderingContext2D,
  frameId: FrameId,
  geom: FrameGeometry
): void {
  const { width: w, height: h } = geom;

  switch (frameId) {
    case "studio-obsidian": {
      ctx.fillStyle = "#111113";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 2;
      ctx.strokeRect(16, 16, w - 32, h - 32);
      break;
    }
    case "alabaster-minimal": {
      ctx.fillStyle = "#F7F6F2";
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "film-35mm": {
      ctx.fillStyle = "#0A0A0B";
      ctx.fillRect(0, 0, w, h);
      // Precision sprocket holes on left and right 48px margins
      ctx.fillStyle = "#1E1E22";
      const holeW = 20;
      const holeH = 28;
      const stepY = 56;
      for (let y = 32; y < h - 32; y += stepY) {
        roundedRectPath(ctx, 20, y, holeW, holeH, 4);
        ctx.fill();
        roundedRectPath(ctx, w - 20 - holeW, y, holeW, holeH, 4);
        ctx.fill();
      }
      break;
    }
    case "editorial-poster": {
      ctx.fillStyle = "#EFECE6";
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "brutalist-butter": {
      ctx.fillStyle = "#F4EBD0";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "#09090B";
      ctx.lineWidth = 10;
      ctx.strokeRect(5, 5, w - 10, h - 10);
      break;
    }
    case "pastel-aura": {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#FCE7F3");
      grad.addColorStop(0.5, "#E0E7FF");
      grad.addColorStop(1, "#ECFDF5");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "wedding-ivory": {
      ctx.fillStyle = "#FBF9F4";
      ctx.fillRect(0, 0, w, h);
      // Double champagne gold frame
      ctx.strokeStyle = "#C5A880";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(20, 20, w - 40, h - 40);
      ctx.lineWidth = 1;
      ctx.strokeRect(28, 28, w - 56, h - 56);
      break;
    }
    case "graduation-bold": {
      ctx.fillStyle = "#141418";
      ctx.fillRect(0, 0, w, h);
      // 10px gold ribbons top and bottom
      ctx.fillStyle = "#D4AF37";
      ctx.fillRect(0, 0, w, 10);
      ctx.fillRect(0, h - 10, w, 10);
      break;
    }
    case "y2k-chrome": {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, "#F4F4F5");
      grad.addColorStop(0.35, "#D4D4D8");
      grad.addColorStop(0.68, "#E4E4E7");
      grad.addColorStop(1, "#A1A1AA");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Subtle specular sheen band
      const sheen = ctx.createLinearGradient(0, 0, w, 0);
      sheen.addColorStop(0, "rgba(255,255,255,0)");
      sheen.addColorStop(0.5, "rgba(255,255,255,0.28)");
      sheen.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, w, h);
      break;
    }
    case "architect-grid": {
      ctx.fillStyle = "#F4F4F5";
      ctx.fillRect(0, 0, w, h);
      // 28px millimeter grid
      ctx.strokeStyle = "rgba(24, 24, 27, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 28; x < w; x += 28) {
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
      }
      for (let y = 28; y < h; y += 28) {
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
      }
      ctx.stroke();
      break;
    }
  }
}

export function drawFrameForeground(
  ctx: CanvasRenderingContext2D,
  frameId: FrameId,
  geom: FrameGeometry,
  titleText: string,
  showDate: boolean
): void {
  const { width: w, height: h, padX, padBottom, slotRects } = geom;
  const cleanTitle = (titleText.trim() || "TPHOTOBOOTH").toUpperCase();
  const dateStr = formatDateStamp();
  const footerTop = h - padBottom;

  ctx.save();
  ctx.textBaseline = "middle";

  switch (frameId) {
    case "studio-obsidian": {
      // Hairline slot borders
      ctx.strokeStyle = "rgba(255, 255, 255, 0.09)";
      ctx.lineWidth = 1.5;
      for (const s of slotRects) {
        roundedRectPath(ctx, s.x, s.y, s.w, s.h, 6);
        ctx.stroke();
      }
      const maxW = w - padX * 2;
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 40, 20, 900);
      ctx.fillStyle = "#FAFAFA";
      ctx.textAlign = "center";
      ctx.font = `900 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, w / 2, footerTop + (showDate ? padBottom * 0.42 : padBottom * 0.5));

      if (showDate) {
        ctx.fillStyle = "#A1A1AA";
        ctx.font = `600 15px "Poppins", sans-serif`;
        ctx.fillText(dateStr.split("").join(" "), w / 2, footerTop + padBottom * 0.72);
      }
      break;
    }

    case "alabaster-minimal": {
      // 2px divider line above footer
      const lineY = footerTop + 26;
      ctx.strokeStyle = "#18181B";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padX, lineY);
      ctx.lineTo(w - padX, lineY);
      ctx.stroke();

      const maxTitleW = (w - padX * 2) * (showDate ? 0.65 : 0.95);
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxTitleW, 34, 18, 800);
      ctx.fillStyle = "#18181B";
      ctx.textAlign = "left";
      ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, padX, footerTop + padBottom * 0.56);

      if (showDate) {
        ctx.fillStyle = "#52525B";
        ctx.textAlign = "right";
        ctx.font = `600 15px "Poppins", sans-serif`;
        ctx.fillText(dateStr, w - padX, footerTop + padBottom * 0.56);
      }
      break;
    }

    case "film-35mm": {
      // Amber frame codes 01A-04A beside each slot
      ctx.fillStyle = "#F59E0B";
      ctx.font = `700 14px "Poppins", sans-serif`;
      ctx.textAlign = "center";
      slotRects.forEach((s, idx) => {
        const code = `0${idx + 1}A`;
        ctx.fillText(code, padX - 24, s.y + 24);
      });

      const maxW = w - padX * 2 - 110;
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 32, 18, 800);
      ctx.fillStyle = "#FAFAFA";
      ctx.textAlign = "left";
      ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, padX, footerTop + padBottom * 0.45);

      // ISO 400 badge
      ctx.fillStyle = "#F59E0B";
      ctx.textAlign = "right";
      ctx.font = `700 16px "Poppins", sans-serif`;
      ctx.fillText("ISO 400", w - padX, footerTop + padBottom * 0.45);

      if (showDate) {
        ctx.fillStyle = "#A1A1AA";
        ctx.textAlign = "left";
        ctx.font = `500 14px "Poppins", sans-serif`;
        ctx.fillText(dateStr, padX, footerTop + padBottom * 0.74);
      }
      break;
    }

    case "editorial-poster": {
      // Top 120px header
      const maxHeaderW = w - padX * 2;
      const headerSize = fitTitleFontSize(ctx, cleanTitle, maxHeaderW, 56, 24, 900);
      ctx.fillStyle = "#18181B";
      ctx.textAlign = "left";
      ctx.font = `900 ${headerSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, padX, 76);

      // Bold 4px line
      ctx.strokeStyle = "#18181B";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(padX, 128);
      ctx.lineTo(w - padX, 128);
      ctx.stroke();

      // Footer EDITION 01 + date
      ctx.fillStyle = "#18181B";
      ctx.font = `700 16px "Poppins", sans-serif`;
      ctx.textAlign = "left";
      ctx.fillText("EDITION 01", padX, footerTop + padBottom * 0.5);

      if (showDate) {
        ctx.fillStyle = "#52525B";
        ctx.textAlign = "right";
        ctx.font = `600 15px "Poppins", sans-serif`;
        ctx.fillText(dateStr, w - padX, footerTop + padBottom * 0.5);
      }
      break;
    }

    case "brutalist-butter": {
      // 5px slot border + solid number badge 01-04
      slotRects.forEach((s, idx) => {
        ctx.strokeStyle = "#09090B";
        ctx.lineWidth = 5;
        ctx.strokeRect(s.x, s.y, s.w, s.h);

        ctx.fillStyle = "#09090B";
        ctx.fillRect(s.x, s.y, 48, 36);
        ctx.fillStyle = "#F4EBD0";
        ctx.font = `800 16px "Poppins", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(`0${idx + 1}`, s.x + 24, s.y + 19);
      });

      // Solid black footer bar
      const barY = footerTop + 24;
      const barH = padBottom - 44;
      ctx.fillStyle = "#09090B";
      ctx.fillRect(padX, barY, w - padX * 2, barH);

      const maxW = (w - padX * 2 - 40) * (showDate ? 0.65 : 0.95);
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 34, 18, 900);
      ctx.fillStyle = "#F4EBD0";
      ctx.textAlign = "left";
      ctx.font = `900 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, padX + 20, barY + barH / 2);

      if (showDate) {
        ctx.fillStyle = "#F4EBD0";
        ctx.textAlign = "right";
        ctx.font = `600 14px "Poppins", sans-serif`;
        ctx.fillText(dateStr, w - padX - 20, barY + barH / 2);
      }
      break;
    }

    case "pastel-aura": {
      const maxW = w - padX * 2;
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 38, 20, 800);
      ctx.fillStyle = "#1E293B";
      ctx.textAlign = "center";
      ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, w / 2, footerTop + (showDate ? padBottom * 0.42 : padBottom * 0.5));

      if (showDate) {
        ctx.fillStyle = "#475569";
        ctx.font = `600 15px "Poppins", sans-serif`;
        ctx.fillText(dateStr, w / 2, footerTop + padBottom * 0.72);
      }
      break;
    }

    case "wedding-ivory": {
      // 4-point star vector ornament at top
      drawFourPointSparkle(ctx, w / 2, 62, 16, 4.5, "#C5A880");
      ctx.fillStyle = "#8C7352";
      ctx.textAlign = "center";
      ctx.font = `600 15px "Poppins", sans-serif`;
      ctx.fillText("C E L E B R A T I N G   L O V E", w / 2, 98);

      const maxW = w - padX * 2 - 20;
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 38, 20, 800);
      ctx.fillStyle = "#1C1917";
      ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, w / 2, footerTop + (showDate ? padBottom * 0.4 : padBottom * 0.48));

      if (showDate) {
        ctx.fillStyle = "#8C7352";
        ctx.font = `600 15px "Poppins", sans-serif`;
        ctx.fillText(dateStr, w / 2, footerTop + padBottom * 0.68);
      }
      break;
    }

    case "graduation-bold": {
      const year = new Date().getFullYear();
      ctx.fillStyle = "#D4AF37";
      ctx.textAlign = "center";
      ctx.font = `800 22px "Poppins", sans-serif`;
      ctx.fillText(`CLASS OF ${year}`, w / 2, 70);

      const maxW = w - padX * 2;
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 38, 20, 900);
      ctx.fillStyle = "#FAFAFA";
      ctx.font = `900 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, w / 2, footerTop + padBottom * 0.36);

      ctx.fillStyle = "#D4AF37";
      ctx.font = `700 14px "Poppins", sans-serif`;
      const sub = showDate ? `GRADUATION ARCHIVE  •  ${dateStr}` : "GRADUATION ARCHIVE";
      ctx.fillText(sub, w / 2, footerTop + padBottom * 0.68);
      break;
    }

    case "y2k-chrome": {
      // Glossy white stroke on each slot
      ctx.strokeStyle = "rgba(255, 255, 255, 0.88)";
      ctx.lineWidth = 4;
      for (const s of slotRects) {
        roundedRectPath(ctx, s.x, s.y, s.w, s.h, 18);
        ctx.stroke();
      }

      const maxW = w - padX * 2 - 96;
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 36, 18, 900);
      ctx.font = `900 ${fontSize}px "Poppins", sans-serif`;
      const textW = ctx.measureText(cleanTitle).width;

      const titleY = footerTop + (showDate ? padBottom * 0.42 : padBottom * 0.5);
      ctx.fillStyle = "#18181B";
      ctx.textAlign = "center";
      ctx.fillText(cleanTitle, w / 2, titleY);

      // Two 4-point sparkles flanking the title
      const sparkleOffset = Math.min(textW / 2 + 26, (w - padX * 2) / 2 - 12);
      drawFourPointSparkle(ctx, w / 2 - sparkleOffset, titleY, 13, 3.5, "#18181B");
      drawFourPointSparkle(ctx, w / 2 + sparkleOffset, titleY, 13, 3.5, "#18181B");

      if (showDate) {
        ctx.fillStyle = "#3F3F46";
        ctx.font = `600 14px "Poppins", sans-serif`;
        ctx.fillText(dateStr, w / 2, footerTop + padBottom * 0.72);
      }
      break;
    }

    case "architect-grid": {
      // Corner precision ticks on every slot
      ctx.strokeStyle = "#18181B";
      ctx.lineWidth = 2;
      const tick = 14;
      for (const s of slotRects) {
        // Top-left
        ctx.beginPath();
        ctx.moveTo(s.x - 6, s.y + tick);
        ctx.lineTo(s.x - 6, s.y - 6);
        ctx.lineTo(s.x + tick, s.y - 6);
        // Top-right
        ctx.moveTo(s.x + s.w - tick, s.y - 6);
        ctx.lineTo(s.x + s.w + 6, s.y - 6);
        ctx.lineTo(s.x + s.w + 6, s.y + tick);
        // Bottom-left
        ctx.moveTo(s.x - 6, s.y + s.h - tick);
        ctx.lineTo(s.x - 6, s.y + s.h + 6);
        ctx.lineTo(s.x + tick, s.y + s.h + 6);
        // Bottom-right
        ctx.moveTo(s.x + s.w - tick, s.y + s.h + 6);
        ctx.lineTo(s.x + s.w + 6, s.y + s.h + 6);
        ctx.lineTo(s.x + s.w + 6, s.y + s.h - tick);
        ctx.stroke();
      }

      const maxW = w - padX * 2;
      const fontSize = fitTitleFontSize(ctx, cleanTitle, maxW, 32, 18, 800);
      ctx.fillStyle = "#18181B";
      ctx.textAlign = "left";
      ctx.font = `800 ${fontSize}px "Poppins", sans-serif`;
      ctx.fillText(cleanTitle, padX, footerTop + padBottom * 0.38);

      ctx.fillStyle = "#52525B";
      ctx.font = `600 13px "Poppins", sans-serif`;
      ctx.fillText("FIG. 01 — DIGITAL CONTACT SHEET", padX, footerTop + padBottom * 0.68);

      if (showDate) {
        ctx.textAlign = "right";
        ctx.fillText(dateStr, w - padX, footerTop + padBottom * 0.68);
      }
      break;
    }
  }

  ctx.restore();
}
