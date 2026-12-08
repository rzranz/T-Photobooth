import type { StripRenderOptions } from "../types/booth";
import { applyPixelFilter } from "./filters";
import {
  computeGeometry,
  drawFrameBackground,
  drawFrameForeground,
  getFrameMeta,
  roundedRectPath,
} from "./frames";
import {
  drawCustomThemeBackground,
  drawCustomThemeForeground,
} from "./themeGenerator";

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

async function ensureFontsReady(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    await Promise.race([
      Promise.all([
        document.fonts.load('800 32px "Poppins"'),
        document.fonts.load('900 40px "Poppins"'),
        document.fonts.load('600 16px "Poppins"'),
        document.fonts.ready,
      ]),
      new Promise<void>((resolve) => setTimeout(resolve, 1500)),
    ]);
  } catch {
    // Graceful fallback if offline
  }
}

/**
 * Downsamples any uploaded image file so its longest side is at most `maxDim` (1440px).
 * Prevents iOS Safari OOM crashes on 12MP-48MP camera roll photos.
 */
export function downsampleImageFile(file: File, maxDim = 1440): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let { naturalWidth: w, naturalHeight: h } = img;
        if (w > maxDim || h > maxDim) {
          const scale = maxDim / Math.max(w, h);
          w = Math.round(w * scale);
          h = Math.round(h * scale);
        }
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("2D context unavailable");
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
        canvas.width = 0;
        canvas.height = 0;
        resolve(dataUrl);
      } catch (err) {
        reject(err);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

/**
 * Captures the current `<video>` frame, mirrors horizontally if requested,
 * and caps longest side to `maxDim` (1440px) as JPEG 0.92.
 */
export function captureVideoFrame(
  video: HTMLVideoElement,
  isMirrored: boolean,
  maxDim = 1440
): string | null {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (!vw || !vh) return null;

  let w = vw;
  let h = vh;
  if (w > maxDim || h > maxDim) {
    const scale = maxDim / Math.max(w, h);
    w = Math.round(w * scale);
    h = Math.round(h * scale);
  }

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.save();
  if (isMirrored) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, w, h);
  ctx.restore();

  const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
  canvas.width = 0;
  canvas.height = 0;
  return dataUrl;
}

/**
 * Computes source crop rectangle with aspect-cover + user pan/zoom.
 */
export function computeCoverCropRect(
  imgW: number,
  imgH: number,
  targetW: number,
  targetH: number,
  zoom = 1,
  offsetX = 0,
  offsetY = 0
): { sx: number; sy: number; sw: number; sh: number } {
  const imgAspect = imgW / imgH;
  const targetAspect = targetW / targetH;
  let baseW = imgW;
  let baseH = imgH;

  if (imgAspect > targetAspect) {
    baseW = imgH * targetAspect;
  } else {
    baseH = imgW / targetAspect;
  }

  const safeZoom = Math.min(2.5, Math.max(1, zoom));
  const sw = baseW / safeZoom;
  const sh = baseH / safeZoom;

  const maxShiftX = Math.max(0, (imgW - sw) / 2);
  const maxShiftY = Math.max(0, (imgH - sh) / 2);

  const sx = Math.min(imgW - sw, Math.max(0, maxShiftX + offsetX * maxShiftX));
  const sy = Math.min(imgH - sh, Math.max(0, maxShiftY + offsetY * maxShiftY));

  return { sx, sy, sw, sh };
}

/**
 * Renders the complete photo strip onto `targetCanvas` with:
 * - Font guard (`document.fonts.ready`)
 * - Procedural frame background
 * - Aspect-cover center crop per slot
 * - Pixel-level ImageData filter (identical across Chrome & iOS Safari)
 * - Procedural frame foreground & auto-fit Poppins typography
 */
export async function renderPhotoStrip(
  targetCanvas: HTMLCanvasElement,
  options: StripRenderOptions
): Promise<HTMLCanvasElement> {
  await ensureFontsReady();

  const geom = computeGeometry(options.layout, options.frameId);
  const frameMeta = getFrameMeta(options.frameId);
  const isCustomAuto = options.frameId === "custom-auto" && !!options.customTheme;
  const slotRadius = isCustomAuto ? options.customTheme!.slotRadius : frameMeta.slotRadius;
  const isDarkFrame = isCustomAuto ? options.customTheme!.isDark : frameMeta.isDark;

  targetCanvas.width = geom.width;
  targetCanvas.height = geom.height;

  const ctx = targetCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  // 1. Background
  if (isCustomAuto) {
    let customBgImg: HTMLImageElement | null = null;
    if (options.customTheme?.customBgDataUrl) {
      try {
        customBgImg = await loadImage(options.customTheme.customBgDataUrl);
      } catch {
        customBgImg = null;
      }
    }
    drawCustomThemeBackground(ctx, options.customTheme!, geom, customBgImg);
  } else {
    drawFrameBackground(ctx, options.frameId, geom);
  }

  // 2. Photos (aspect-cover crop + pixel filter)
  const loadedImages = await Promise.all(
    geom.slotRects.map(async (_, idx) => {
      const src = options.photos[idx];
      if (!src) return null;
      try {
        return await loadImage(src);
      } catch {
        return null;
      }
    })
  );

  for (let i = 0; i < geom.slotRects.length; i++) {
    const slot = geom.slotRects[i];
    const img = loadedImages[i];

    ctx.save();
    roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, slotRadius);
    ctx.clip();

    if (img) {
      const tr = options.photoTransforms?.[i];
      const { sx, sy, sw, sh } = computeCoverCropRect(
        img.naturalWidth,
        img.naturalHeight,
        slot.w,
        slot.h,
        tr?.zoom ?? 1,
        tr?.offsetX ?? 0,
        tr?.offsetY ?? 0
      );

      ctx.drawImage(img, sx, sy, sw, sh, slot.x, slot.y, slot.w, slot.h);
      ctx.restore();

      // Apply pixel-level filter on the slot region
      if (options.filterId !== "original") {
        applyPixelFilter(ctx, slot.x, slot.y, slot.w, slot.h, options.filterId);
      }

      // Per-slot custom caption if provided
      const caption = options.slotCaptions?.[i]?.trim();
      if (caption) {
        ctx.save();
        roundedRectPath(ctx, slot.x, slot.y, slot.w, slot.h, slotRadius);
        ctx.clip();
        ctx.font = `700 18px "Poppins", sans-serif`;
        const textW = ctx.measureText(caption).width;
        const pillW = Math.min(slot.w - 24, textW + 28);
        const pillH = 34;
        const pillX = slot.x + (slot.w - pillW) / 2;
        const pillY = slot.y + slot.h - pillH - 14;
        ctx.fillStyle = "rgba(9, 9, 11, 0.72)";
        roundedRectPath(ctx, pillX, pillY, pillW, pillH, 999);
        ctx.fill();
        ctx.fillStyle = "#FAFAFA";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(caption, slot.x + slot.w / 2, pillY + pillH / 2 + 1, pillW - 16);
        ctx.restore();
      }
    } else {
      // Empty slot placeholder
      ctx.fillStyle = isDarkFrame ? "#1C1C21" : "#E4E4E7";
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
      ctx.fillStyle = isDarkFrame ? "#52525B" : "#A1A1AA";
      ctx.font = `700 28px "Poppins", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`0${i + 1}`, slot.x + slot.w / 2, slot.y + slot.h / 2);
      ctx.restore();
    }
  }

  // 3. Foreground ornaments & typography
  if (isCustomAuto) {
    drawCustomThemeForeground(ctx, options.customTheme!, geom, options.titleText, options.showDate);
  } else {
    drawFrameForeground(ctx, options.frameId, geom, options.titleText, options.showDate);
  }

  return targetCanvas;
}
