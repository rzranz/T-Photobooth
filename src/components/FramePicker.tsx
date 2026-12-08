import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Calendar, ImagePlus, Printer, RefreshCw, Sparkles, Type, Wand2 } from "lucide-react";
import { FILTER_CATALOG } from "../lib/filters";
import { FRAME_CATALOG } from "../lib/frames";
import { downsampleImageFile, renderPhotoStrip } from "../lib/stripRenderer";
import { generateThemeFromPrompt } from "../lib/themeGenerator";
import { useBoothStore } from "../store/useBoothStore";
import type { FrameCategory } from "../types/booth";

const CATEGORIES: { id: "all" | FrameCategory; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "trend", label: "Trend" },
  { id: "genz", label: "Gen Z" },
  { id: "minimal", label: "Minimal" },
  { id: "analog", label: "Analog" },
  { id: "editorial", label: "Editorial" },
  { id: "event", label: "Event" },
];

export function FramePicker() {
  const layout = useBoothStore((s) => s.layout);
  const photos = useBoothStore((s) => s.photos);
  const filterId = useBoothStore((s) => s.filterId);
  const frameId = useBoothStore((s) => s.frameId);
  const customTheme = useBoothStore((s) => s.customTheme);
  const titleText = useBoothStore((s) => s.titleText);
  const showDate = useBoothStore((s) => s.showDate);

  const setFilterId = useBoothStore((s) => s.setFilterId);
  const setFrameId = useBoothStore((s) => s.setFrameId);
  const setCustomTheme = useBoothStore((s) => s.setCustomTheme);
  const setTitleText = useBoothStore((s) => s.setTitleText);
  const setShowDate = useBoothStore((s) => s.setShowDate);
  const setStage = useBoothStore((s) => s.setStage);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgFileInputRef = useRef<HTMLInputElement | null>(null);
  const [category, setCategory] = useState<"all" | FrameCategory>("all");
  const [isRendering, setIsRendering] = useState(false);
  const [themePrompt, setThemePrompt] = useState(customTheme?.prompt ?? "");
  const [variation, setVariation] = useState(0);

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
        });
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    }, 40);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [photos, layout, frameId, filterId, titleText, showDate, customTheme]);

  const handleGenerateTheme = (nextVar = 0) => {
    const prompt = themePrompt.trim() || "Cute Pink Studio";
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
        customTheme ?? generateThemeFromPrompt(themePrompt || "Custom Photo Bg", 0, dataUrl);
      setCustomTheme({ ...base, customBgDataUrl: dataUrl });
    } catch {
      // Ignore invalid image
    }
  };

  const visibleFrames =
    category === "all"
      ? FRAME_CATALOG
      : FRAME_CATALOG.filter((f) => f.category === category);

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:gap-8 w-full max-w-6xl mx-auto">
      {/* Left 60% / Top 70%: Live Canvas Strip Preview */}
      <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-2xl bg-[#111114] border border-white/10 p-4 sm:p-6 min-h-[360px] lg:min-h-[580px] relative">
        {isRendering && (
          <div className="absolute top-3 right-3 rounded-full bg-[#0B0B0D]/80 border border-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
            Rendering...
          </div>
        )}
        <canvas
          ref={canvasRef}
          className="max-h-[54vh] lg:max-h-[72vh] w-auto max-w-full rounded-sm shadow-2xl object-contain"
        />
      </div>

      {/* Right 40% / Bottom 30%: Studio Controls */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-5 rounded-2xl bg-[#18181B] border border-white/10 p-4 sm:p-6">
        <div className="flex flex-col gap-5">
          {/* Section 1: Pixel Filters */}
          <div>
            <div className="flex items-center gap-2 mb-2.5">
              <Sparkles className="h-3.5 w-3.5 text-[#A1A1AA]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                Filter Warna Piksel
              </span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {FILTER_CATALOG.map((f) => {
                const active = f.id === filterId;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterId(f.id)}
                    className={`shrink-0 inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-white text-[#09090B] border-white font-semibold"
                        : "bg-[#0B0B0D] text-[#FAFAFA] border-white/10 hover:border-white/25"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-black/20 shrink-0"
                      style={{ backgroundColor: f.swatchColor }}
                    />
                    <span>{f.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 2: Auto-Generate Custom Theme */}
          <div className="rounded-xl bg-[#0B0B0D] border border-white/10 p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-pink-300">
                <Wand2 className="h-3.5 w-3.5" />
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
                placeholder="Ketik tema (mis: Wanted, Sunset, Neon)"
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
          </div>

          {/* Section 3: Procedural Frames */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                16 Frame Prosedural
              </span>
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      category === c.id
                        ? "bg-white/15 text-white"
                        : "text-[#A1A1AA] hover:text-white"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2 max-h-[210px] overflow-y-auto pr-1">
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

          {/* Section 3: Custom Typography & Date */}
          <div className="flex flex-col gap-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="strip-title-input"
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]"
                >
                  <Type className="h-3.5 w-3.5" />
                  <span>Judul Strip Kustom</span>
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
          </div>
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
