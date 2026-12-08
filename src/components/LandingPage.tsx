import { useEffect, useRef, useState } from "react";
import { ArrowRight, Camera, Heart, Sparkles, Upload, Wand2 } from "lucide-react";
import { LAYOUT_SLOT_COUNTS, useBoothStore } from "../store/useBoothStore";
import { renderPhotoStrip } from "../lib/stripRenderer";
import { COQUETTE_THEMES, generateThemeFromPrompt } from "../lib/themeGenerator";
import type { CustomThemeSpec, FrameId, LayoutId } from "../types/booth";

interface TemplateCardSpec {
  id: string;
  name: string;
  subtitle: string;
  layout: LayoutId;
  frameId: FrameId;
  titleText: string;
  customTheme?: CustomThemeSpec;
}

const TEMPLATE_SHOWCASE: TemplateCardSpec[] = [
  {
    id: "coquette-3",
    name: "Coquette Ribbon",
    subtitle: "Putih Semi-Pink • Gen Z",
    layout: "strip-3",
    frameId: "coquette-ribbon",
    titleText: "TPHOTOBOOTH",
  },
  {
    id: "coquette-hibiscus-showcase",
    name: "Coquette Hibiscus",
    subtitle: "Vintage Wine • Coquette",
    layout: "strip-4",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[0].theme,
  },
  {
    id: "coquette-lace-showcase",
    name: "Coquette Espresso Lace",
    subtitle: "Polka & Lace • Coquette",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[4].theme,
  },
  {
    id: "f1-4",
    name: "F1 Paddock Pass",
    subtitle: "Racing Telemetry • Trend",
    layout: "strip-4",
    frameId: "f1-paddock",
    titleText: "BOX BOX P1",
  },
  {
    id: "license-2x2",
    name: "ID Driver License",
    subtitle: "Holographic Card • Trend",
    layout: "grid-2x2",
    frameId: "driver-license",
    titleText: "ICONIC PASS",
  },
  {
    id: "wanted-3",
    name: "Wanted Poster",
    subtitle: "Retro Kraft • Auto Theme",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "STRAWHAT CREW",
    customTheme: generateThemeFromPrompt("Wanted One Piece"),
  },
  {
    id: "wave-6",
    name: "Blue Hour Wave",
    subtitle: "Dreamy Sky • 6-Cut Grid",
    layout: "grid-3x2",
    frameId: "custom-auto",
    titleText: "WAVE TO EARTH",
    customTheme: generateThemeFromPrompt("Wave Ocean Blue"),
  },
  {
    id: "matcha-bento",
    name: "Matcha Cloud",
    subtitle: "Cafe Aesthetic • Bento 3",
    layout: "bento-3",
    frameId: "matcha-cloud",
    titleText: "MATCHA CLUB",
  },
  {
    id: "pixel-4",
    name: "Pixel Arcade Y2K",
    subtitle: "Retro Window • 4-Cut",
    layout: "strip-4",
    frameId: "pixel-arcade",
    titleText: "PHOTO.EXE",
  },
  {
    id: "cherry-3x2",
    name: "Cherry Gingham",
    subtitle: "Cute Picnic • 6-Cut",
    layout: "grid-3x2",
    frameId: "cherry-soda",
    titleText: "CHERRY POP",
  },
];

function TemplateCanvasThumb({ spec }: { spec: TemplateCardSpec }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const emptyPhotos = Array.from(
      { length: LAYOUT_SLOT_COUNTS[spec.layout] },
      () => null
    );
    renderPhotoStrip(canvas, {
      photos: emptyPhotos,
      layout: spec.layout,
      frameId: spec.frameId,
      filterId: "original",
      titleText: spec.titleText,
      showDate: true,
      customTheme: spec.customTheme ?? null,
    }).catch(() => {
      if (cancelled) return;
    });
    return () => {
      cancelled = true;
    };
  }, [spec]);

  return (
    <canvas
      ref={canvasRef}
      className="h-44 sm:h-48 w-auto max-w-full rounded-md shadow-md object-contain"
    />
  );
}

const QUICK_LAYOUTS: { id: LayoutId; label: string }[] = [
  { id: "strip-3", label: "3-Cut" },
  { id: "strip-4", label: "4-Cut" },
  { id: "grid-3x2", label: "6-Cut" },
  { id: "grid-2x2", label: "2×2" },
  { id: "bento-3", label: "Bento" },
  { id: "polaroid-1", label: "Polaroid" },
];

export function LandingPage() {
  const setStage = useBoothStore((s) => s.setStage);
  const setSourceMode = useBoothStore((s) => s.setSourceMode);
  const applyTemplatePreset = useBoothStore((s) => s.applyTemplatePreset);

  const [promptInput, setPromptInput] = useState("");
  const [selectedLayout, setSelectedLayout] = useState<LayoutId>("strip-4");

  const handleStart = (mode: "camera" | "upload") => {
    setSourceMode(mode);
    setStage("setup");
  };

  const handleGenerateAndUse = (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = promptInput.trim() || "TPHOTOBOOTH";
    const generated = generateThemeFromPrompt(prompt, 0);
    setSourceMode("camera");
    applyTemplatePreset(selectedLayout, "custom-auto", "TPHOTOBOOTH", generated);
  };

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-gradient-to-b from-[#FFF9FB] via-[#FFF0F6] to-[#FFE4EF] text-[#3B1726]">
      {/* Cute Pastel Polka / Dot Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-45"
        style={{
          backgroundImage: "radial-gradient(#F472B6 1.25px, transparent 1.25px)",
          backgroundSize: "26px 26px",
        }}
      />

      {/* Soft Dreamy Pink Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 h-80 w-80 rounded-full bg-[#FBCFE8]/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 -right-24 h-96 w-96 rounded-full bg-[#F9A8D4]/40 blur-3xl"
      />

      {/* Top Mini Nav */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-6 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/85 backdrop-blur-md border border-pink-200 px-3.5 py-1.5 shadow-sm">
          <Heart className="h-3.5 w-3.5 text-pink-500 fill-pink-500" />
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-pink-700">
            Isaa&apos;s Photobooth
          </span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/80 border border-pink-200/80 px-3 py-1 text-[11px] font-semibold text-pink-600">
          <Sparkles className="h-3.5 w-3.5 text-pink-500" />
          <span>100% Private • Tanpa Iklan • Tanpa Watermark</span>
        </span>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-8 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-start gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-pink-100/90 border border-pink-200 px-3.5 py-1 text-xs font-semibold text-pink-700">
            <Sparkles className="h-3.5 w-3.5 text-pink-500" />
            <span>Putih Semi-Pink Studio • Auto Theme Generator</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.12] text-[#3B1726]">
            Hai ini Photobooth buatann Isaa, selamat mencoba yaa
          </h1>

          <p className="text-sm sm:text-base font-medium text-[#7A445A] max-w-xl leading-relaxed">
            Pilih template background cetakan favoritmu (F1, ID License, Coquette, Wanted, Matcha),
            atau ketik tema impianmu sendiri agar sistem otomatis membuatkan desain strip-nya!
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-1">
            <button
              type="button"
              onClick={() => handleStart("camera")}
              className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#EC4899] hover:bg-[#DB2777] text-white px-7 py-3.5 text-sm font-bold shadow-lg shadow-pink-500/25 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>Mulai Foto Sekarang</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => handleStart("upload")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/90 hover:bg-white border border-pink-200 text-[#831843] px-6 py-3.5 text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Upload className="h-4 w-4 text-pink-500" />
              <span>Unggah dari Galeri</span>
            </button>
          </div>
        </div>

        {/* Auto-Generate Custom Theme Card */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleGenerateAndUse}
            className="rounded-3xl bg-white/90 backdrop-blur-md border-2 border-pink-200 p-5 sm:p-6 shadow-xl shadow-pink-200/40 flex flex-col gap-4"
          >
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-xl bg-pink-100 flex items-center justify-center">
                <Wand2 className="h-4 w-4 text-pink-600" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#3B1726]">
                  Auto-Generate Tema Strip
                </h2>
                <p className="text-[11px] text-[#8C4A64]">
                  Ketik tema bebas, sistem langsung buatkan desainnya
                </p>
              </div>
            </div>

            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Contoh: Wanted One Piece, Cyberpunk, Sunset, Matcha..."
              className="w-full rounded-xl bg-[#FFF8FA] border border-pink-200 focus:border-pink-400 focus:outline-none px-4 py-3 text-sm text-[#3B1726] placeholder:text-pink-300"
            />

            <div className="flex flex-wrap gap-1.5">
              {QUICK_LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedLayout(l.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    selectedLayout === l.id
                      ? "bg-[#EC4899] text-white"
                      : "bg-pink-50 text-pink-700 hover:bg-pink-100"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#3B1726] hover:bg-[#522136] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-pink-300" />
              <span>Generate &amp; Pakai Tema</span>
            </button>
          </form>
        </div>
      </section>

      {/* Template Gallery Section (Inspired by Creator Strip Galleries) */}
      <section className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#3B1726]">
              Template Background Cetakan Pilihan
            </h2>
            <p className="text-xs sm:text-sm text-[#7A445A]">
              Ukuran dan proporsi cetakan otomatis menyesuaikan layout photo strip
            </p>
          </div>
          <span className="text-xs font-semibold text-pink-700 bg-white/80 border border-pink-200 rounded-full px-3 py-1 self-start sm:self-auto">
            {TEMPLATE_SHOWCASE.length} Template Siap Pakai
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {TEMPLATE_SHOWCASE.map((tpl) => {
            const slotCount = LAYOUT_SLOT_COUNTS[tpl.layout];
            return (
              <div
                key={tpl.id}
                className="group rounded-2xl bg-white/95 border border-pink-200/90 p-3 shadow-sm hover:shadow-xl hover:shadow-pink-200/50 transition-all flex flex-col justify-between gap-3"
              >
                {/* Top badges */}
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5">
                    Free
                  </span>
                  <span className="rounded-full bg-pink-50 text-pink-700 border border-pink-200 px-2 py-0.5">
                    {slotCount} foto
                  </span>
                </div>

                {/* Live Scaled Strip Preview */}
                <div className="rounded-xl bg-[#FDF2F8] border border-pink-100 py-3 px-2 flex items-center justify-center min-h-[195px]">
                  <TemplateCanvasThumb spec={tpl} />
                </div>

                {/* Title & CTA */}
                <div className="flex flex-col gap-2">
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#3B1726] truncate">
                      {tpl.name}
                    </h3>
                    <p className="text-[11px] text-[#8C4A64] truncate">{tpl.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSourceMode("camera");
                      applyTemplatePreset(
                        tpl.layout,
                        tpl.frameId,
                        tpl.titleText,
                        tpl.customTheme ?? null
                      );
                    }}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#EC4899] hover:bg-[#DB2777] text-white py-2 px-3 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span>Pakai Template</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subtle Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pb-8 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#8C4A64]">
        <span>♡ Dibuat khusus oleh Isaa • Client-Side Studio</span>
        <span>7 Layout Trendy • 16+ Procedural &amp; Auto Frames • 3D Print</span>
      </footer>
    </div>
  );
}
