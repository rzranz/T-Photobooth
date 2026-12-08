export type LayoutId =
  | "strip-4"
  | "grid-2x2"
  | "duo-2"
  | "polaroid-1"
  | "strip-3"
  | "grid-3x2"
  | "bento-3";

export type FilterId = "original" | "noir" | "warm-film" | "soft-matte" | "cool-studio";

export type FrameId =
  | "studio-obsidian"
  | "alabaster-minimal"
  | "film-35mm"
  | "editorial-poster"
  | "brutalist-butter"
  | "pastel-aura"
  | "wedding-ivory"
  | "graduation-bold"
  | "y2k-chrome"
  | "architect-grid"
  | "f1-paddock"
  | "driver-license"
  | "coquette-ribbon"
  | "pixel-arcade"
  | "matcha-cloud"
  | "cherry-soda"
  | "custom-auto";

export type ThemePattern = "gradient" | "grid" | "dots" | "stripes" | "waves" | "poster";
export type ThemeOrnament = "sparkles" | "hearts" | "stars" | "wanted-lines" | "tape" | "none";

export interface PhotoTransform {
  zoom: number; // 1.0 to 2.5
  offsetX: number; // -1 to 1
  offsetY: number; // -1 to 1
}

export interface CustomThemeSpec {
  prompt: string;
  name: string;
  bgColors: [string, string, string];
  pattern: ThemePattern;
  ornament: ThemeOrnament;
  textColor: string;
  accentColor: string;
  slotBorderColor: string;
  slotRadius: number;
  badgeText: string;
  isDark: boolean;
  customBgDataUrl?: string | null;
  bgZoom?: number; // 1.0 to 2.5
  bgOffsetX?: number; // -1 to 1
  bgOffsetY?: number; // -1 to 1
}

export type StageId = "landing" | "setup" | "capture" | "styling" | "print";

export type SourceMode = "camera" | "upload";

export type FrameCategory = "coquette" | "minimal" | "analog" | "editorial" | "event" | "trend" | "genz";

export interface SlotRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface FrameGeometry {
  width: number;
  height: number;
  padX: number;
  padTop: number;
  padBottom: number;
  gap: number;
  slotRects: SlotRect[];
}

export interface StripRenderOptions {
  photos: (string | null)[];
  layout: LayoutId;
  frameId: FrameId;
  filterId: FilterId;
  titleText: string;
  showDate: boolean;
  customTheme?: CustomThemeSpec | null;
  photoTransforms?: PhotoTransform[];
  slotCaptions?: string[];
}

export interface LayoutMeta {
  id: LayoutId;
  name: string;
  subtitle: string;
  slotCount: number;
  cols: number;
  rows: number;
  aspectRatio: number; // width / height
  canvasWidth: number;
  gap: number;
}

export interface FilterMeta {
  id: FilterId;
  name: string;
  cssPreview: string;
  swatchColor: string;
}

export interface FrameMeta {
  id: FrameId;
  name: string;
  category: FrameCategory;
  swatch: string;
  slotRadius: number;
  isDark: boolean;
}
