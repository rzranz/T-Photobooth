import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowLeftRight,
  Calendar,
  ImagePlus,
  Move,
  Palette,
  Printer,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  Type,
} from "lucide-react";
import { FILTER_CATALOG } from "../lib/filters";
import { FRAME_CATALOG, computeGeometry } from "../lib/frames";
import { downsampleImageFile, renderPhotoStrip } from "../lib/stripRenderer";
import { COQUETTE_THEMES, generateThemeFromPrompt } from "../lib/themeGenerator";
import { DEFAULT_TRANSFORM, useBoothStore } from "../store/useBoothStore";
import type { FrameCategory } from "../types/booth";

const CATEGORIES: { id: "all" | FrameCategory; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "coquette", label: "Coquette" },
  { id: "trend", label: "Trend" },
  { id: "genz", label: "Gen Z" },
  { id: "minimal", label: "Minimal" },
  { id: "analog", label: "Analog" },
  { id: "editorial", label: "Editorial" },
  { id: "event", label: "Event" },
];

type StudioTab = "style" | "framing" | "text";

export function FramePicker() {
  const layout = useBoothStore((s) => s.layout);
  const photos = useBoothStore((s) => s.photos);
  const photoTransforms = useBoothStore((s) => s.photoTransforms);
  const slotCaptions = useBoothStore((s) => s.slotCaptions);
  const filterId = useBoothStore((s) => s.filterId);
  const frameId = useBoothStore((s) => s.frameId);
  const customTheme = useBoothStore((s) => s.customTheme);
  const titleText = useBoothStore((s) => s.titleText);
  const showDate = useBoothStore((s) => s.showDate);

  const setFilterId = useBoothStore((s) => s.setFilterId);
  const setFrameId = useBoothStore((s) => s.setFrameId);
  const setCustomTheme = useBoothStore((s) => s.setCustomTheme);
  const updateCustomTheme = useBoothStore((s) => s.updateCustomTheme);
  const setPhotoTransform = useBoothStore((s) => s.setPhotoTransform);
  const resetPhotoTransform = useBoothStore((s) => s.resetPhotoTransform);
  const swapPhotos = useBoothStore((s) => s.swapPhotos);
  const setSlotCaption = useBoothStore((s) => s.setSlotCaption);
  const setTitleText = useBoothStore((s) => s.setTitleText);
  const setShowDate = useBoothStore((s) => s.setShowDate);
  const setStage = useBoothStore((s) => s.setStage);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const dragStateRef = useRef<{
    slotIndex: number;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  } | null>(null);

  const [activeTab, setActiveTab] = useState<StudioTab>("style");
  const [category, setCategory] = useState<"all" | FrameCategory>("all");
  const [isRendering, setIsRendering] = useState(false);
  const [themePrompt, setThemePrompt] = useState(customTheme?.prompt ?? "");
  const [variation, setVariation] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(0);
  const [swapSourceSlot, setSwapSourceSlot] = useState<number | null>(null);
  const [showFrameEditor, setShowFrameEditor] = useState(false);

  useEffect(() => {
    if (selectedSlot >= photos.length) {
      setSelectedSlot(0);
    }
  }, [photos.length, selectedSlot]);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (!canvasRef.current) return;
      setIsRendering(true);
      try {
        await renderPhotoStrip(canvasRef.current, {
          photos,
          layout,
          frameId,
          filterId,
          titleText,
          showDate,
          customTheme,
          photoTransforms,
          slotCaptions,
        });
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    }, 30);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    photos,
    layout,
    frameId,
    filterId,
    titleText,
    showDate,
    customTheme,
    photoTransforms,
    slotCaptions,
  ]);

  const handleGenerateTheme = (nextVar = 0) => {
    const prompt = themePrompt.trim() || "TPHOTOBOOTH";
    const generated = generateThemeFromPrompt(prompt, nextVar, customTheme?.customBgDataUrl);
    setVariation(nextVar);
    setCustomTheme(generated);
  };

  const handleCustomBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await downsampleImageFile(file, 1440);
      const base =
        customTheme ?? generateThemeFromPrompt(themePrompt || "TPHOTOBOOTH", 0, dataUrl);
      setCustomTheme({
        ...base,
        customBgDataUrl: dataUrl,
        bgZoom: 1,
        bgOffsetX: 0,
        bgOffsetY: 0,
      });
    } catch {
      // Ignore invalid image
    }
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const cx = (e.clientX - rect.left) * scaleX;
    const cy = (e.clientY - rect.top) * scaleY;

    const geom = computeGeometry(layout, frameId);
    const hitIdx = geom.slotRects.findIndex(
      (s) => cx >= s.x && cx <= s.x + s.w && cy >= s.y && cy <= s.y + s.h
    );

    if (hitIdx !== -1) {
      if (swapSourceSlot !== null) {
        swapPhotos(swapSourceSlot, hitIdx);
        setSelectedSlot(hitIdx);
        setSwapSourceSlot(null);
        return;
      }
      setSelectedSlot(hitIdx);
      const tr = photoTransforms[hitIdx] ?? DEFAULT_TRANSFORM;
      dragStateRef.current = {
        slotIndex: hitIdx,
        startX: e.clientX,
        startY: e.clientY,
        origOffsetX: tr.offsetX,
        origOffsetY: tr.offsetY,
      };
      canvas.setPointerCapture(e.pointerId);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / 80;
    const dy = (e.clientY - drag.startY) / 80;
    setPhotoTransform(drag.slotIndex, {
      offsetX: drag.origOffsetX - dx,
      offsetY: drag.origOffsetY - dy,
    });
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragStateRef.current) {
      dragStateRef.current = null;
      canvasRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  const handleSlotButtonClick = (idx: number) => {
    if (swapSourceSlot !== null) {
      swapPhotos(swapSourceSlot, idx);
      setSelectedSlot(idx);
      setSwapSourceSlot(null);
    } else {
      setSelectedSlot(idx);
    }
  };

  const visibleFrames =
    category === "all"
      ? FRAME_CATALOG
      : FRAME_CATALOG.filter((f) => f.category === category);

  const activeTransform = photoTransforms[selectedSlot] ?? DEFAULT_TRANSFORM;
  const hasCustomBg = frameId === "custom-auto" && !!customTheme?.customBgDataUrl;

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:gap-8 w-full max-w-6xl mx-auto">
      {/* Left 60% / Top 70%: Interactive Live Canvas Strip Preview */}
      <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-2xl bg-[#111114] border border-white/10 p-4 sm:p-6 min-h-[360px] lg:min-h-[600px] relative">
        <div className="absolute top-3 left-3 z-10 rounded-full bg-[#0B0B0D]/85 border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
          {swapSourceSlot !== null
            ? `Pilih slot tujuan tukar dari 0${swapSourceSlot + 1}`
            : `Slot 0${selectedSlot + 1} dipilih • Geser foto di kanvas`}
        </div>

        {isRendering && (
          <div className="absolute top-3 right-3 z-10 rounded-full bg-[#0B0B0D]/80 border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
            Rendering...
          </div>
        )}

        <canvas
          ref={canvasRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          className="max-h-[54vh] lg:max-h-[72vh] w-auto max-w-full rounded-sm shadow-2xl object-contain touch-none cursor-grab active:cursor-grabbing"
        />
      </div>

      {/* Right 40% / Bottom 30%: Studio Controls */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-2xl bg-[#18181B] border border-white/10 p-4 sm:p-5">
        {/* Clean 3-Tab Switcher */}
        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#0B0B0D] p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab("style")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "style"
                ? "bg-white text-[#09090B]"
                : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Frame</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("framing")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "framing"
                ? "bg-white text-[#09090B]"
                : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Move className="h-3.5 w-3.5" />
            <span>Atur Foto</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("text")}
            className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "text"
                ? "bg-white text-[#09090B]"
                : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span>Teks</span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="flex-1 flex flex-col gap-5 overflow-y-auto max-h-[500px] pr-1">
          {activeTab === "style" && (
            <>
              {/* Pixel Filters - Full visible grid, no horizontal clipping */}
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA] mb-2.5">
                  Filter Warna Piksel
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FILTER_CATALOG.map((f) => {
                    const active = f.id === filterId;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFilterId(f.id)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 min-h-[40px] text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                          active
                            ? "bg-white text-[#09090B] border-white font-semibold"
                            : "bg-[#0B0B0D] text-[#FAFAFA] border-white/10 hover:border-white/25"
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/20 shrink-0"
                          style={{ backgroundColor: f.swatchColor }}
                        />
                        <span className="truncate">{f.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Edit Frame Toggle + Collapsible Auto-Generate Theme & Background Framing */}
              <div className="flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowFrameEditor((v) => !v)}
                  className={`w-full inline-flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    showFrameEditor
                      ? "bg-pink-500/15 border-pink-400/50 text-pink-200"
                      : "bg-[#0B0B0D] border-white/10 hover:border-white/25 text-[#FAFAFA]"
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    <Palette className="h-3.5 w-3.5 text-pink-400" aria-hidden="true" />
                    <span>Edit Frame</span>
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                    {showFrameEditor ? "Tutup" : "Custom Tema & BG"}
                  </span>
                </button>

                {showFrameEditor && (
                  <div className="rounded-xl bg-[#0B0B0D] border border-white/10 p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-pink-300">
                    <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Auto-Generate Tema</span>
                  </span>
                  {frameId === "custom-auto" && (
                    <button
                      type="button"
                      onClick={() => handleGenerateTheme(variation + 1)}
                      className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA] hover:text-white cursor-pointer"
                    >
                      <RefreshCw className="h-3 w-3" />
                      <span>Acak</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={themePrompt}
                    onChange={(e) => setThemePrompt(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleGenerateTheme(0);
                    }}
                    placeholder="Ketik tema (Wanted, Sunset, Neon...)"
                    className="flex-1 min-w-0 rounded-lg bg-[#18181B] border border-white/10 focus:border-pink-400/60 focus:outline-none px-3 py-2 text-xs text-[#FAFAFA] placeholder:text-zinc-500"
                  />
                  <button
                    type="button"
                    onClick={() => handleGenerateTheme(0)}
                    className="shrink-0 rounded-lg bg-pink-500 hover:bg-pink-600 px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    Buat
                  </button>
                  <button
                    type="button"
                    onClick={() => bgFileInputRef.current?.click()}
                    title="Unggah Gambar Background Sendiri"
                    className="shrink-0 rounded-lg bg-white/10 hover:bg-white/15 border border-white/10 p-2 text-[#FAFAFA] transition-colors cursor-pointer"
                  >
                    <ImagePlus className="h-4 w-4" />
                  </button>
                  <input
                    ref={bgFileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCustomBgUpload}
                    className="hidden"
                  />
                </div>

                {/* Background Resize & Position Controls */}
                {hasCustomBg && customTheme && (
                  <div className="pt-2 border-t border-white/10 flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A1A1AA]">
                        Atur Ukuran &amp; Posisi Background
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateCustomTheme({ bgZoom: 1, bgOffsetX: 0, bgOffsetY: 0 })
                        }
                        className="text-[10px] text-pink-300 hover:underline cursor-pointer"
                      >
                        Reset
                      </button>
                    </div>
                    <label className="flex items-center justify-between gap-3 text-[11px] text-[#A1A1AA]">
                      <span className="w-16">Zoom</span>
                      <input
                        type="range"
                        min={1}
                        max={2.5}
                        step={0.05}
                        value={customTheme.bgZoom ?? 1}
                        onChange={(e) =>
                          updateCustomTheme({ bgZoom: Number(e.target.value) })
                        }
                        className="flex-1 accent-pink-400"
                      />
                      <span className="w-10 text-right">
                        {(customTheme.bgZoom ?? 1).toFixed(2)}x
                      </span>
                    </label>
                    <label className="flex items-center justify-between gap-3 text-[11px] text-[#A1A1AA]">
                      <span className="w-16">Geser X</span>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={customTheme.bgOffsetX ?? 0}
                        onChange={(e) =>
                          updateCustomTheme({ bgOffsetX: Number(e.target.value) })
                        }
                        className="flex-1 accent-pink-400"
                      />
                      <span className="w-10 text-right">
                        {Math.round((customTheme.bgOffsetX ?? 0) * 100)}%
                      </span>
                    </label>
                    <label className="flex items-center justify-between gap-3 text-[11px] text-[#A1A1AA]">
                      <span className="w-16">Geser Y</span>
                      <input
                        type="range"
                        min={-1}
                        max={1}
                        step={0.05}
                        value={customTheme.bgOffsetY ?? 0}
                        onChange={(e) =>
                          updateCustomTheme({ bgOffsetY: Number(e.target.value) })
                        }
                        className="flex-1 accent-pink-400"
                      />
                      <span className="w-10 text-right">
                        {Math.round((customTheme.bgOffsetY ?? 0) * 100)}%
                      </span>
                    </label>
                  </div>
                )}
                  </div>
                )}
              </div>

              {/* Procedural Frames - Wrapping categories, single clean scroll */}
              <div>
                <span className="block text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA] mb-2.5">
                  Pilih Frame &amp; Tema
                </span>
                <div className="flex flex-wrap items-center gap-1.5 pb-3">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setCategory(c.id)}
                      className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                        category === c.id
                          ? "bg-white text-[#09090B]"
                          : "text-[#A1A1AA] hover:text-white bg-[#0B0B0D] border border-white/10"
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {(category === "all" || category === "coquette") &&
                    COQUETTE_THEMES.map((item) => {
                      const active =
                        frameId === "custom-auto" &&
                        customTheme?.customBgDataUrl === item.previewUrl;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setCustomTheme({ ...item.theme })}
                          className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                            active
                              ? "bg-white/10 border-white ring-1 ring-white/30"
                              : "bg-[#0B0B0D] border-white/10 hover:border-white/25"
                          }`}
                        >
                          <img
                            src={item.previewUrl}
                            alt={item.name}
                            className="h-7 w-7 rounded-lg border border-white/15 object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#FAFAFA] truncate">
                              {item.name}
                            </p>
                            <p className="text-[10px] uppercase tracking-[0.14em] text-pink-300">
                              coquette
                            </p>
                          </div>
                        </button>
                      );
                    })}

                  {visibleFrames.map((frame) => {
                    const active = frame.id === frameId;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        onClick={() => setFrameId(frame.id)}
                        className={`flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                          active
                            ? "bg-white/10 border-white ring-1 ring-white/30"
                            : "bg-[#0B0B0D] border-white/10 hover:border-white/25"
                        }`}
                      >
                        <span
                          className="h-7 w-7 rounded-lg border border-white/15 shrink-0"
                          style={{ background: frame.swatch }}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#FAFAFA] truncate">
                            {frame.name}
                          </p>
                          <p className="text-[10px] uppercase tracking-[0.14em] text-[#A1A1AA]">
                            {frame.category}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {activeTab === "framing" && (
            <div className="flex flex-col gap-4">
              {/* Slot Picker & Swap */}
              <div className="rounded-xl bg-[#0B0B0D] border border-white/10 p-3 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                    Pilih / Tukar Posisi Slot
                  </span>
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setSwapSourceSlot(swapSourceSlot === null ? selectedSlot : null)
                      }
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                        swapSourceSlot !== null
                          ? "bg-amber-500 text-black"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      <ArrowLeftRight className="h-3 w-3" />
                      <span>{swapSourceSlot !== null ? "Batal Tukar" : "Tukar Slot"}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-2">
                  {photos.map((src, idx) => {
                    const isSel = idx === selectedSlot;
                    const isSwapSrc = idx === swapSourceSlot;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleSlotButtonClick(idx)}
                        className={`relative aspect-[4/3] rounded-lg overflow-hidden border transition-all cursor-pointer ${
                          isSwapSrc
                            ? "border-amber-400 ring-2 ring-amber-400/50"
                            : isSel
                              ? "border-white ring-2 ring-white/30"
                              : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        {src ? (
                          <img src={src} alt={`Slot ${idx + 1}`} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full bg-[#18181B] flex items-center justify-center text-[10px] text-zinc-500">
                            0{idx + 1}
                          </div>
                        )}
                        <span className="absolute bottom-1 left-1 rounded bg-black/75 px-1.5 py-0.5 text-[9px] font-bold text-white">
                          0{idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Per-Slot Zoom & Pan */}
              <div className="rounded-xl bg-[#0B0B0D] border border-white/10 p-3.5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAFAFA]">
                    Framing Slot 0{selectedSlot + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => resetPhotoTransform(selectedSlot)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA] hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>

                <label className="flex items-center justify-between gap-3 text-xs text-[#A1A1AA]">
                  <span className="w-16">Zoom</span>
                  <input
                    type="range"
                    min={1}
                    max={2.5}
                    step={0.05}
                    value={activeTransform.zoom}
                    onChange={(e) =>
                      setPhotoTransform(selectedSlot, { zoom: Number(e.target.value) })
                    }
                    className="flex-1 accent-white"
                  />
                  <span className="w-11 text-right font-medium text-[#FAFAFA]">
                    {activeTransform.zoom.toFixed(2)}x
                  </span>
                </label>

                <label className="flex items-center justify-between gap-3 text-xs text-[#A1A1AA]">
                  <span className="w-16">Geser X</span>
                  <input
                    type="range"
                    min={-1}
                    max={1}
                    step={0.05}
                    value={activeTransform.offsetX}
                    onChange={(e) =>
                      setPhotoTransform(selectedSlot, { offsetX: Number(e.target.value) })
                    }
                    className="flex-1 accent-white"
                  />
                  <span className="w-11 text-right font-medium text-[#FAFAFA]">
                    {Math.round(activeTransform.offsetX * 100)}%
                  </span>
                </label>

                <label className="flex items-center justify-between gap-3 text-xs text-[#A1A1AA]">
                  <span className="w-16">Geser Y</span>
                  <input
                    type="range"
                    min={-1}
                    max={1}
                    step={0.05}
                    value={activeTransform.offsetY}
                    onChange={(e) =>
                      setPhotoTransform(selectedSlot, { offsetY: Number(e.target.value) })
                    }
                    className="flex-1 accent-white"
                  />
                  <span className="w-11 text-right font-medium text-[#FAFAFA]">
                    {Math.round(activeTransform.offsetY * 100)}%
                  </span>
                </label>
              </div>
            </div>
          )}

          {activeTab === "text" && (
            <div className="flex flex-col gap-3.5">
              {/* Main Strip Title */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="strip-title-input"
                    className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]"
                  >
                    Judul Utama Strip
                  </label>
                  <span className="text-[11px] font-medium text-[#A1A1AA]">
                    {titleText.length}/24
                  </span>
                </div>
                <input
                  id="strip-title-input"
                  type="text"
                  maxLength={24}
                  value={titleText}
                  onChange={(e) => setTitleText(e.target.value)}
                  placeholder="TPHOTOBOOTH"
                  className="w-full rounded-xl bg-[#0B0B0D] border border-white/10 focus:border-white/40 focus:outline-none px-3.5 py-2.5 text-sm font-medium text-[#FAFAFA] placeholder:text-zinc-600"
                />
              </div>

              {/* Date Toggle */}
              <button
                type="button"
                onClick={() => setShowDate(!showDate)}
                className="flex items-center justify-between rounded-xl bg-[#0B0B0D] border border-white/10 hover:border-white/25 px-3.5 py-2.5 transition-colors cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-medium text-[#FAFAFA]">
                  <Calendar className="h-4 w-4 text-[#A1A1AA]" />
                  Tampilkan Tanggal Otomatis
                </span>
                <span
                  className={`h-5 w-9 rounded-full p-0.5 transition-colors ${
                    showDate ? "bg-[#10B981]" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`block h-4 w-4 rounded-full bg-white transition-transform ${
                      showDate ? "translate-x-4" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>

              {/* Per-Slot Custom Captions */}
              <div className="rounded-xl bg-[#0B0B0D] border border-white/10 p-3 flex flex-col gap-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                  Tulisan Tambahan per Frame / Slot
                </span>
                {photos.map((_, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-[10px] font-bold tracking-[0.14em] text-[#A1A1AA] w-12 shrink-0">
                      SLOT 0{idx + 1}
                    </span>
                    <input
                      type="text"
                      maxLength={24}
                      value={slotCaptions[idx] ?? ""}
                      onChange={(e) => setSlotCaption(idx, e.target.value)}
                      placeholder={`Catatan foto 0${idx + 1} (opsional)`}
                      className="flex-1 min-w-0 rounded-lg bg-[#18181B] border border-white/10 focus:border-white/35 focus:outline-none px-3 py-1.5 text-xs text-[#FAFAFA] placeholder:text-zinc-600"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2.5 pt-3 border-t border-white/10">
          <button
            type="button"
            onClick={() => setStage("print")}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[#09090B] hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            <span>Cetak Strip 3D</span>
          </button>

          <button
            type="button"
            onClick={() => setStage("capture")}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-transparent hover:bg-white/5 border border-white/10 px-4 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Kembali ke Pengambilan Foto</span>
          </button>
        </div>
      </div>
    </div>
  );
}
