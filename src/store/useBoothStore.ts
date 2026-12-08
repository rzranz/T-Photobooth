import { create } from "zustand";
import type { CustomThemeSpec, FilterId, FrameId, LayoutId, SourceMode, StageId } from "../types/booth";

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

  setStage: (stage: StageId) => void;
  setSourceMode: (mode: SourceMode) => void;
  setLayout: (layout: LayoutId) => void;
  setPhotoAt: (index: number, dataUrl: string) => void;
  clearPhotoAt: (index: number) => void;
  setPhotosBatch: (dataUrls: string[]) => void;
  setActiveSlotIndex: (index: number) => void;
  setRetakeSlotIndex: (index: number | null) => void;
  setFilterId: (filterId: FilterId) => void;
  setFrameId: (frameId: FrameId) => void;
  setCustomTheme: (theme: CustomThemeSpec | null) => void;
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

  setStage: (stage) => set({ stage }),
  setSourceMode: (sourceMode) => set({ sourceMode }),

  setLayout: (layout) =>
    set((state) => {
      const targetCount = LAYOUT_SLOT_COUNTS[layout];
      const nextPhotos = Array.from({ length: targetCount }, (_, i) => state.photos[i] ?? null);
      const nextActive = Math.min(state.activeSlotIndex, targetCount - 1);
      return {
        layout,
        photos: nextPhotos,
        activeSlotIndex: Math.max(0, nextActive),
        retakeSlotIndex: null,
      };
    }),

  setPhotoAt: (index, dataUrl) =>
    set((state) => {
      const next = [...state.photos];
      if (index >= 0 && index < next.length) {
        next[index] = dataUrl;
      }
      const firstEmpty = next.findIndex((p) => p === null);
      return {
        photos: next,
        activeSlotIndex: firstEmpty === -1 ? next.length - 1 : firstEmpty,
        retakeSlotIndex: null,
      };
    }),

  clearPhotoAt: (index) =>
    set((state) => {
      const next = [...state.photos];
      if (index >= 0 && index < next.length) {
        next[index] = null;
      }
      return {
        photos: next,
        activeSlotIndex: index,
      };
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

  resetPhotos: () =>
    set((state) => ({
      photos: createEmptySlots(state.layout),
      activeSlotIndex: 0,
      retakeSlotIndex: null,
    })),

  resetSession: () =>
    set((state) => ({
      stage: "setup",
      photos: createEmptySlots(state.layout),
      activeSlotIndex: 0,
      retakeSlotIndex: null,
    })),
}));
