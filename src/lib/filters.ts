import type { FilterId, FilterMeta } from "../types/booth";

export const FILTER_CATALOG: FilterMeta[] = [
  {
    id: "original",
    name: "Clean",
    cssPreview: "none",
    swatchColor: "#FAFAFA",
  },
  {
    id: "noir",
    name: "Noir B&W",
    cssPreview: "grayscale(100%) contrast(1.24)",
    swatchColor: "#27272A",
  },
  {
    id: "warm-film",
    name: "Kodak Warm",
    cssPreview: "sepia(0.24) saturate(1.18) contrast(1.06) brightness(1.02)",
    swatchColor: "#F59E0B",
  },
  {
    id: "soft-matte",
    name: "Soft Matte",
    cssPreview: "saturate(0.88) contrast(0.92) brightness(1.06)",
    swatchColor: "#D4D4D8",
  },
  {
    id: "cool-studio",
    name: "Cool Studio",
    cssPreview: "contrast(1.08) saturate(0.96) hue-rotate(-6deg)",
    swatchColor: "#60A5FA",
  },
];

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : v | 0;
}

/**
 * Applies pixel-level color grading directly via ImageData.
 * Guaranteed 100% identical across Chrome, Firefox, and iOS Safari
 * (avoids Safari ctx.filter export bugs).
 */
export function applyPixelFilter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  filterId: FilterId
): void {
  if (filterId === "original") return;

  const rx = Math.max(0, Math.floor(x));
  const ry = Math.max(0, Math.floor(y));
  const rw = Math.min(ctx.canvas.width - rx, Math.ceil(w));
  const rh = Math.min(ctx.canvas.height - ry, Math.ceil(h));
  if (rw <= 0 || rh <= 0) return;

  const imgData = ctx.getImageData(rx, ry, rw, rh);
  const d = imgData.data;
  const len = d.length;

  if (filterId === "noir") {
    const contrast = 1.24;
    for (let i = 0; i < len; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const v = clampByte((lum - 128) * contrast + 128);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
  } else if (filterId === "warm-film") {
    const contrast = 1.06;
    for (let i = 0; i < len; i += 4) {
      let r = d[i] * 1.07 + 10;
      let g = d[i + 1] * 1.02 + 4;
      let b = d[i + 2] * 0.88 - 4;
      r = (r - 128) * contrast + 128;
      g = (g - 128) * contrast + 128;
      b = (b - 128) * contrast + 128;
      d[i] = clampByte(r);
      d[i + 1] = clampByte(g);
      d[i + 2] = clampByte(b);
    }
  } else if (filterId === "soft-matte") {
    const contrast = 0.92;
    const desat = 0.12;
    const lift = 18;
    for (let i = 0; i < len; i += 4) {
      let r = d[i];
      let g = d[i + 1];
      let b = d[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      r = r + (lum - r) * desat;
      g = g + (lum - g) * desat;
      b = b + (lum - b) * desat;
      d[i] = clampByte((r - 128) * contrast + 128 + lift);
      d[i + 1] = clampByte((g - 128) * contrast + 128 + lift);
      d[i + 2] = clampByte((b - 128) * contrast + 128 + lift);
    }
  } else if (filterId === "cool-studio") {
    const contrast = 1.08;
    for (let i = 0; i < len; i += 4) {
      let r = d[i] * 0.95 - 3;
      let g = d[i + 1] * 1.0 + 1;
      let b = d[i + 2] * 1.09 + 10;
      d[i] = clampByte((r - 128) * contrast + 128);
      d[i + 1] = clampByte((g - 128) * contrast + 128);
      d[i + 2] = clampByte((b - 128) * contrast + 128);
    }
  }

  ctx.putImageData(imgData, rx, ry);
}
