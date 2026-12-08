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
    id: "coquette-hibiscus",
    name: "Hibiscus Wine",
    subtitle: "Vintage Floral • Coquette",
    layout: "strip-4",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[0].theme,
  },
  {
    id: "coquette-script",
    name: "Script & Florals",
    subtitle: "Parchment Collage • Coquette",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[1].theme,
  },
  {
    id: "coquette-butterfly",
    name: "Butterfly Beige",
    subtitle: "Soft Plaster • Coquette",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[2].theme,
  },
  {
    id: "coquette-knit",
    name: "Knit & Bow",
    subtitle: "Cable Knit Lace • Coquette",
    layout: "bento-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[3].theme,
  },
  {
    id: "coquette-espresso",
    name: "Espresso Lace",
    subtitle: "Polka & Lace • Coquette",
    layout: "strip-4",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[4].theme,
  },
  {
    id: "coquette-denim",
    name: "Denim Polka Lace",
    subtitle: "Maroon Denim • Coquette",
    layout: "grid-3x2",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[5].theme,
  },
  {
    id: "coquette-corduroy",
    name: "Corduroy Gingham",
    subtitle: "Burgundy Stars • Coquette",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[6].theme,
  },
  {
    id: "f1-4",
    name: "F1 Paddock Pass",
    subtitle: "Racing Telemetry • Trend",
    layout: "strip-4",
    frameId: "f1-paddock",
    titleText: "TPHOTOBOOTH",
  },
  {
    id: "license-2x2",
    name: "ID Driver License",
    subtitle: "Holographic Card • Trend",
    layout: "grid-2x2",
    frameId: "driver-license",
    titleText: "TPHOTOBOOTH",
  },
  {
    id: "wanted-3",
    name: "Wanted Poster",
    subtitle: "Retro Kraft • Auto Theme",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: generateThemeFromPrompt("Wanted One Piece"),
  },
  {
    id: "wave-6",
    name: "Blue Hour Wave",
    subtitle: "Dreamy Sky • 6-Cut Grid",
    layout: "grid-3x2",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: generateThemeFromPrompt("Wave Ocean Blue"),
  },
  {
    id: "coquette-bow-3",
    name: "Coquette Ribbon",
    subtitle: "Putih Semi-Pink • Gen Z",
    layout: "strip-3",
    frameId: "coquette-ribbon",
    titleText: "TPHOTOBOOTH",
  },
];

function CoquetteBowSvg({ className = "w-7 h-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 42"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 20C22 8 6 4 4 15C2 24 14 28 32 21C50 28 62 24 60 15C58 4 42 8 32 20Z"
        fill="#F472B6"
        fillOpacity="0.88"
        stroke="#9D174D"
        strokeWidth="2"
      />
      <path
        d="M29 22L18 39L26 35L32 24L38 35L46 39L35 22"
        fill="#F9A8D4"
        stroke="#9D174D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="20" r="4.5" fill="#EC4899" stroke="#9D174D" strokeWidth="2" />
    </svg>
  );
}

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
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-gradient-to-b from-[#FFF9FA] via-[#FDF0F4] to-[#F9E2EA] text-[#4A121F]">
      {/* Scalloped Coquette Lace Top Ribbon */}
      <div
        aria-hidden="true"
        className="h-3 w-full opacity-75"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12px 0px, #FFFFFF 10px, transparent 11px)",
          backgroundSize: "24px 12px",
        }}
      />

      {/* Delicate Coquette Polka-Dot Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-40"
        style={{
          backgroundImage: "radial-gradient(#D9779B 1.2px, transparent 1.2px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Soft Blush & Vintage Cream Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-24 -left-24 h-80 w-80 rounded-full bg-[#FBCFE8]/65 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed top-1/3 -right-24 h-96 w-96 rounded-full bg-[#F9A8D4]/40 blur-3xl"
      />

      {/* Top Mini Nav */}
      <header className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-5 flex items-center justify-between">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-md border border-rose-200 px-3.5 py-1.5 shadow-sm">
          <CoquetteBowSvg className="w-5 h-3.5" />
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#881337]">
            Isaa&apos;s Coquette Booth
          </span>
        </div>

        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-white/85 border border-rose-200/80 px-3.5 py-1 text-[11px] font-semibold text-[#9D174D]">
          <Heart className="h-3 w-3 text-rose-500 fill-rose-500" />
          <span>Putih Semi-Pink • Tanpa Iklan • Tanpa Watermark</span>
        </span>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pt-8 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 flex flex-col items-start gap-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 border border-dashed border-rose-300 px-3.5 py-1 text-xs font-semibold text-[#9D174D] shadow-xs">
            <CoquetteBowSvg className="w-4 h-3" />
            <span>Coquette Edition • 7 Lace &amp; Floral Themes</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.12] text-[#4A121F]">
            Hai ini Photobooth buatann Isaa, selamat mencoba yaa
          </h1>

          <p className="text-sm sm:text-base font-medium text-[#7F4352] max-w-xl leading-relaxed">
            Pilih koleksi background Coquette (Hibiscus Wine, Espresso Lace, Knit &amp; Bow,
            Corduroy Gingham), F1, ID License, atau ketik tema impianmu sendiri lalu atur framing
            &amp; cetak 3D!
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-1">
            <button
              type="button"
              onClick={() => handleStart("camera")}
              className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#9D174D] hover:bg-[#831843] text-white px-7 py-3.5 text-sm font-bold shadow-lg shadow-rose-900/20 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>Mulai Foto Sekarang</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => handleStart("upload")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/95 hover:bg-white border border-rose-200 text-[#881337] px-6 py-3.5 text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Upload className="h-4 w-4 text-rose-500" />
              <span>Unggah dari Galeri</span>
            </button>
          </div>
        </div>

        {/* Auto-Generate Custom Theme Card with Coquette Lace Frame */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleGenerateAndUse}
            className="relative rounded-3xl bg-white/95 backdrop-blur-md border-2 border-dashed border-rose-300 p-5 sm:p-6 shadow-xl shadow-rose-200/45 flex flex-col gap-4"
          >
            <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FFF9FA] px-2 rounded-full">
              <CoquetteBowSvg className="w-8 h-5" />
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <div className="h-9 w-9 rounded-xl bg-rose-100 flex items-center justify-center">
                <Wand2 className="h-4 w-4 text-[#9D174D]" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#4A121F]">
                  Auto-Generate Tema Strip
                </h2>
                <p className="text-[11px] text-[#7F4352]">
                  Ketik tema bebas, sistem langsung buatkan desainnya
                </p>
              </div>
            </div>

            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Contoh: Coquette Pink, Wanted, Cyberpunk, Sunset..."
              className="w-full rounded-xl bg-[#FFF8FA] border border-rose-200 focus:border-rose-400 focus:outline-none px-4 py-3 text-sm text-[#4A121F] placeholder:text-rose-300"
            />

            <div className="flex flex-wrap gap-1.5">
              {QUICK_LAYOUTS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedLayout(l.id)}
                  className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                    selectedLayout === l.id
                      ? "bg-[#9D174D] text-white"
                      : "bg-rose-50 text-[#881337] hover:bg-rose-100"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#4A121F] hover:bg-[#350B15] text-white px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] transition-colors cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-rose-300" />
              <span>Generate &amp; Pakai Tema</span>
            </button>
          </form>
        </div>
      </section>

      {/* Coquette & Trend Template Gallery Section */}
      <section className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pb-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div className="flex items-center gap-2.5">
            <CoquetteBowSvg className="w-7 h-5 hidden sm:block" />
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#4A121F]">
                Koleksi Template Coquette &amp; Pilihan
              </h2>
              <p className="text-xs sm:text-sm text-[#7F4352]">
                Ukuran dan proporsi cetakan otomatis menyesuaikan layout photo strip
              </p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#881337] bg-white/85 border border-rose-200 rounded-full px-3 py-1 self-start sm:self-auto">
            {TEMPLATE_SHOWCASE.length} Template Siap Pakai
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {TEMPLATE_SHOWCASE.map((tpl) => {
            const slotCount = LAYOUT_SLOT_COUNTS[tpl.layout];
            return (
              <div
                key={tpl.id}
                className="group rounded-2xl bg-white/95 border border-rose-200/90 p-3 shadow-sm hover:shadow-xl hover:shadow-rose-200/50 transition-all flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="rounded-full bg-rose-50 text-[#9D174D] border border-rose-200 px-2 py-0.5">
                    ♡ Free
                  </span>
                  <span className="rounded-full bg-[#FFF5F7] text-[#881337] border border-rose-200 px-2 py-0.5">
                    {slotCount} foto
                  </span>
                </div>

                <div className="rounded-xl bg-[#FDF2F5] border border-dashed border-rose-200 py-3 px-2 flex items-center justify-center min-h-[195px]">
                  <TemplateCanvasThumb spec={tpl} />
                </div>

                <div className="flex flex-col gap-2">
                  <div>
                    <h3 className="text-xs sm:text-sm font-extrabold text-[#4A121F] truncate">
                      {tpl.name}
                    </h3>
                    <p className="text-[11px] text-[#7F4352] truncate">{tpl.subtitle}</p>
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
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#9D174D] hover:bg-[#831843] text-white py-2 px-3 text-xs font-bold transition-colors cursor-pointer"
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
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pb-8 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#7F4352]">
        <span>♡ Coquette Edition oleh Isaa • Client-Side Studio</span>
        <span>7 Layout Trendy • 7 Tema Coquette • 16+ Procedural Frames • 3D Print</span>
      </footer>
    </div>
  );
}
