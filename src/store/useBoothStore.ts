import { create } from "zustand";
import type {
  CustomThemeSpec,
  FilterId,
  FrameId,
  LayoutId,
  PhotoTransform,
  SourceMode,
  StageId,
} from "../types/booth";

export const DEFAULT_TRANSFORM: PhotoTransform = { zoom: 1, offsetX: 0, offsetY: 0 };

function createDefaultTransforms(layout: LayoutId): PhotoTransform[] {
  return Array.from({ length: LAYOUT_SLOT_COUNTS[layout] }, () => ({ ...DEFAULT_TRANSFORM }));
}

function createEmptyCaptions(layout: LayoutId): string[] {
  return Array.from({ length: LAYOUT_SLOT_COUNTS[layout] }, () => "");
}

export const LAYOUT_SLOT_COUNTS: Record<LayoutId, number> = {
  "strip-4": 4,
  "grid-2x2": 4,
  "duo-2": 2,
  "polaroid-1": 1,
  "strip-3": 3,
  "grid-3x2": 6,
  "bento-3": 3,
};

interface BoothState {
  stage: StageId;
  sourceMode: SourceMode;
  layout: LayoutId;
  photos: (string | null)[];
  photoTransforms: PhotoTransform[];
  slotCaptions: string[];
  activeSlotIndex: number;
  retakeSlotIndex: number | null;
  filterId: FilterId;
  frameId: FrameId;
  customTheme: CustomThemeSpec | null;
  titleText: string;
  showDate: boolean;
  timerSeconds: 0 | 3 | 5;
  isMirrored: boolean;
  facingMode: "user" | "environment";
  flashEnabled: boolean;
  ringLightEnabled: boolean;
  ringLightTone: "natural" | "warm" | "cool";

  setStage: (stage: StageId) => void;
  setSourceMode: (mode: SourceMode) => void;
  setLayout: (layout: LayoutId) => void;
  setPhotoAt: (index: number, dataUrl: string) => void;
  clearPhotoAt: (index: number) => void;
  swapPhotos: (fromIdx: number, toIdx: number) => void;
  setPhotoTransform: (index: number, patch: Partial<PhotoTransform>) => void;
  resetPhotoTransform: (index: number) => void;
  setSlotCaption: (index: number, caption: string) => void;
  setPhotosBatch: (dataUrls: string[]) => void;
  setActiveSlotIndex: (index: number) => void;
  setRetakeSlotIndex: (index: number | null) => void;
  setFilterId: (filterId: FilterId) => void;
  setFrameId: (frameId: FrameId) => void;
  setCustomTheme: (theme: CustomThemeSpec | null) => void;
  updateCustomTheme: (patch: Partial<CustomThemeSpec>) => void;
  applyTemplatePreset: (
    layout: LayoutId,
    frameId: FrameId,
    titleText?: string,
    customTheme?: CustomThemeSpec | null
  ) => void;
  setTitleText: (title: string) => void;
  setShowDate: (show: boolean) => void;
  setTimerSeconds: (sec: 0 | 3 | 5) => void;
  toggleMirror: () => void;
  toggleFacingMode: () => void;
  toggleFlash: () => void;
  toggleRingLight: () => void;
  setRingLightTone: (tone: "natural" | "warm" | "cool") => void;
  resetPhotos: () => void;
  resetSession: () => void;
}

function createEmptySlots(layout: LayoutId): (string | null)[] {
  return Array.from({ length: LAYOUT_SLOT_COUNTS[layout] }, () => null);
}

export const useBoothStore = create<BoothState>((set) => ({
  stage: "landing",
  sourceMode: "camera",
  layout: "strip-4",
  photos: createEmptySlots("strip-4"),
  photoTransforms: createDefaultTransforms("strip-4"),
  slotCaptions: createEmptyCaptions("strip-4"),
  activeSlotIndex: 0,
  retakeSlotIndex: null,
  filterId: "original",
  frameId: "studio-obsidian",
  customTheme: null,
  titleText: "TPHOTOBOOTH",
  showDate: true,
  timerSeconds: 3,
  isMirrored: true,
  facingMode: "user",
  flashEnabled: true,
  ringLightEnabled: false,
  ringLightTone: "natural",

  setStage: (stage) => set({ stage }),
  setSourceMode: (sourceMode) => set({ sourceMode }),

  setLayout: (layout) =>
    set((state) => {
      const targetCount = LAYOUT_SLOT_COUNTS[layout];
      const nextPhotos = Array.from({ length: targetCount }, (_, i) => state.photos[i] ?? null);
      const nextTransforms = Array.from(
        { length: targetCount },
        (_, i) => state.photoTransforms[i] ?? { ...DEFAULT_TRANSFORM }
      );
      const nextCaptions = Array.from(
        { length: targetCount },
        (_, i) => state.slotCaptions[i] ?? ""
      );
      const nextActive = Math.min(state.activeSlotIndex, targetCount - 1);
      return {
        layout,
        photos: nextPhotos,
        photoTransforms: nextTransforms,
        slotCaptions: nextCaptions,
        activeSlotIndex: Math.max(0, nextActive),
        retakeSlotIndex: null,
      };
    }),

  setPhotoAt: (index, dataUrl) =>
    set((state) => {
      const next = [...state.photos];
      const nextTransforms = [...state.photoTransforms];
      if (index >= 0 && index < next.length) {
        next[index] = dataUrl;
        nextTransforms[index] = { ...DEFAULT_TRANSFORM };
      }
      const firstEmpty = next.findIndex((p) => p === null);
      return {
        photos: next,
        photoTransforms: nextTransforms,
        activeSlotIndex: firstEmpty === -1 ? next.length - 1 : firstEmpty,
        retakeSlotIndex: null,
      };
    }),

  clearPhotoAt: (index) =>
    set((state) => {
      const next = [...state.photos];
      const nextTransforms = [...state.photoTransforms];
      if (index >= 0 && index < next.length) {
        next[index] = null;
        nextTransforms[index] = { ...DEFAULT_TRANSFORM };
      }
      return {
        photos: next,
        photoTransforms: nextTransforms,
        activeSlotIndex: index,
      };
    }),

  swapPhotos: (fromIdx, toIdx) =>
    set((state) => {
      if (
        fromIdx === toIdx ||
        fromIdx < 0 ||
        toIdx < 0 ||
        fromIdx >= state.photos.length ||
        toIdx >= state.photos.length
      ) {
        return state;
      }
      const nextPhotos = [...state.photos];
      const nextTransforms = [...state.photoTransforms];
      const nextCaptions = [...state.slotCaptions];
      [nextPhotos[fromIdx], nextPhotos[toIdx]] = [nextPhotos[toIdx], nextPhotos[fromIdx]];
      [nextTransforms[fromIdx], nextTransforms[toIdx]] = [
        nextTransforms[toIdx],
        nextTransforms[fromIdx],
      ];
      [nextCaptions[fromIdx], nextCaptions[toIdx]] = [
        nextCaptions[toIdx],
        nextCaptions[fromIdx],
      ];
      return {
        photos: nextPhotos,
        photoTransforms: nextTransforms,
        slotCaptions: nextCaptions,
        activeSlotIndex: toIdx,
      };
    }),

  setPhotoTransform: (index, patch) =>
    set((state) => {
      const next = [...state.photoTransforms];
      if (index >= 0 && index < next.length) {
        const cur = next[index] ?? { ...DEFAULT_TRANSFORM };
        next[index] = {
          zoom: Math.min(2.5, Math.max(1, patch.zoom ?? cur.zoom)),
          offsetX: Math.min(1, Math.max(-1, patch.offsetX ?? cur.offsetX)),
          offsetY: Math.min(1, Math.max(-1, patch.offsetY ?? cur.offsetY)),
        };
      }
      return { photoTransforms: next };
    }),

  resetPhotoTransform: (index) =>
    set((state) => {
      const next = [...state.photoTransforms];
      if (index >= 0 && index < next.length) {
        next[index] = { ...DEFAULT_TRANSFORM };
      }
      return { photoTransforms: next };
    }),

  setSlotCaption: (index, caption) =>
    set((state) => {
      const next = [...state.slotCaptions];
      if (index >= 0 && index < next.length) {
        next[index] = caption.slice(0, 24);
      }
      return { slotCaptions: next };
    }),

  setPhotosBatch: (dataUrls) =>
    set((state) => {
      const count = LAYOUT_SLOT_COUNTS[state.layout];
      const next = Array.from({ length: count }, (_, i) => dataUrls[i] ?? state.photos[i] ?? null);
      return {
        photos: next,
        activeSlotIndex: Math.min(dataUrls.length, count - 1),
        retakeSlotIndex: null,
      };
    }),

  setActiveSlotIndex: (activeSlotIndex) => set({ activeSlotIndex }),
  setRetakeSlotIndex: (retakeSlotIndex) => set({ retakeSlotIndex }),
  setFilterId: (filterId) => set({ filterId }),
  setFrameId: (frameId) => set({ frameId }),
  setCustomTheme: (customTheme) =>
    set({
      customTheme,
      frameId: customTheme ? "custom-auto" : "studio-obsidian",
    }),
  updateCustomTheme: (patch) =>
    set((state) =>
      state.customTheme
        ? { customTheme: { ...state.customTheme, ...patch } }
        : state
    ),
  applyTemplatePreset: (layout, frameId, titleText, customTheme) =>
    set((state) => {
      const targetCount = LAYOUT_SLOT_COUNTS[layout];
      const nextPhotos = Array.from({ length: targetCount }, (_, i) => state.photos[i] ?? null);
      return {
        layout,
        frameId,
        customTheme: customTheme ?? null,
        titleText: titleText ? titleText.slice(0, 24) : state.titleText,
        photos: nextPhotos,
        photoTransforms: createDefaultTransforms(layout),
        slotCaptions: createEmptyCaptions(layout),
        activeSlotIndex: 0,
        retakeSlotIndex: null,
        stage: "capture",
      };
    }),
  setTitleText: (title) => set({ titleText: title.slice(0, 24) }),
  setShowDate: (showDate) => set({ showDate }),
  setTimerSeconds: (timerSeconds) => set({ timerSeconds }),
  toggleMirror: () => set((s) => ({ isMirrored: !s.isMirrored })),
  toggleFacingMode: () =>
    set((s) => ({
      facingMode: s.facingMode === "user" ? "environment" : "user",
      // Auto-disable mirror on rear camera, enable on front camera
      isMirrored: s.facingMode === "environment",
    })),
  toggleFlash: () => set((s) => ({ flashEnabled: !s.flashEnabled })),
  toggleRingLight: () => set((s) => ({ ringLightEnabled: !s.ringLightEnabled })),
  setRingLightTone: (ringLightTone) => set({ ringLightTone }),

  resetPhotos: () =>
    set((state) => ({
      photos: createEmptySlots(state.layout),
      photoTransforms: createDefaultTransforms(state.layout),
      slotCaptions: createEmptyCaptions(state.layout),
      activeSlotIndex: 0,
      retakeSlotIndex: null,
    })),

  resetSession: () =>
    set((state) => ({
      stage: "setup",
      photos: createEmptySlots(state.layout),
      photoTransforms: createDefaultTransforms(state.layout),
      slotCaptions: createEmptyCaptions(state.layout),
      activeSlotIndex: 0,
      retakeSlotIndex: null,
    })),
}));
