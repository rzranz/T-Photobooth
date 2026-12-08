import { useEffect, useRef, useState } from "react";
import { Camera, Palette, Upload } from "lucide-react";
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
    subtitle: "Vintage Floral, Coquette",
    layout: "strip-4",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[0].theme,
  },
  {
    id: "coquette-script",
    name: "Script & Florals",
    subtitle: "Parchment Collage, Coquette",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[1].theme,
  },
  {
    id: "coquette-butterfly",
    name: "Butterfly Beige",
    subtitle: "Soft Plaster, Coquette",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[2].theme,
  },
  {
    id: "coquette-knit",
    name: "Knit & Bow",
    subtitle: "Cable Knit Lace, Coquette",
    layout: "bento-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[3].theme,
  },
  {
    id: "coquette-espresso",
    name: "Espresso Lace",
    subtitle: "Polka & Lace, Coquette",
    layout: "strip-4",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[4].theme,
  },
  {
    id: "coquette-denim",
    name: "Denim Polka Lace",
    subtitle: "Maroon Denim, Coquette",
    layout: "grid-3x2",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[5].theme,
  },
  {
    id: "coquette-corduroy",
    name: "Corduroy Gingham",
    subtitle: "Burgundy Stars, Coquette",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[6].theme,
  },
  {
    id: "f1-4",
    name: "F1 Paddock Pass",
    subtitle: "Racing Telemetry",
    layout: "strip-4",
    frameId: "f1-paddock",
    titleText: "TPHOTOBOOTH",
  },
  {
    id: "license-2x2",
    name: "ID Driver License",
    subtitle: "Holographic Card",
    layout: "grid-2x2",
    frameId: "driver-license",
    titleText: "TPHOTOBOOTH",
  },
  {
    id: "wanted-3",
    name: "Wanted Poster",
    subtitle: "Retro Kraft, Auto Theme",
    layout: "strip-3",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: generateThemeFromPrompt("Wanted One Piece"),
  },
  {
    id: "wave-6",
    name: "Blue Hour Wave",
    subtitle: "Dreamy Sky, 6-Cut Grid",
    layout: "grid-3x2",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: generateThemeFromPrompt("Wave Ocean Blue"),
  },
  {
    id: "coquette-bow-3",
    name: "Coquette Ribbon",
    subtitle: "Putih Semi-Pink, Gen Z",
    layout: "strip-3",
    frameId: "coquette-ribbon",
    titleText: "TPHOTOBOOTH",
  },
];

function CoquetteBowSvg({ className = "w-7 h-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 42" fill="none" aria-hidden="true" className={className}>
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
      className="h-44 sm:h-48 w-auto max-w-full rounded-md shadow-sm object-contain"
    />
  );
}

const QUICK_LAYOUTS: { id: LayoutId; label: string }[] = [
  { id: "strip-3", label: "3-Cut" },
  { id: "strip-4", label: "4-Cut" },
  { id: "grid-3x2", label: "6-Cut" },
  { id: "grid-2x2", label: "2x2" },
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
    <div className="min-h-dvh w-full overflow-x-hidden bg-[#FDF5F7] text-[#4A121F]">
      {/* Scalloped Coquette Lace Top Ribbon */}
      <div
        aria-hidden="true"
        className="h-3 w-full"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12px 0px, #FFFFFF 10px, transparent 11px)",
          backgroundSize: "24px 12px",
        }}
      />

      {/* Clean Studio Header */}
      <header className="max-w-6xl w-full mx-auto px-5 sm:px-8 pt-6 pb-2 flex items-center justify-between border-b border-rose-200/70">
        <div className="flex items-center gap-2.5 pb-3">
          <CoquetteBowSvg className="w-6 h-4" />
          <span className="text-sm font-extrabold tracking-tight text-[#4A121F]">
            TPhotobooth
          </span>
        </div>

        <span className="text-xs font-medium text-[#7F4352] pb-3">
          Diproses langsung di browser, tanpa watermark
        </span>
      </header>

      {/* Hero Section */}
      <main>
        <section className="max-w-6xl w-full mx-auto px-5 sm:px-8 pt-10 pb-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-5">
            <h1 className="text-3xl sm:text-5xl font-black tracking-[-0.03em] leading-[1.12] text-[#4A121F]">
              Hai ini Photobooth buatann Isaa, selamat mencoba yaa
            </h1>

            <p className="text-sm sm:text-base font-normal text-[#6E3444] max-w-xl leading-relaxed">
              Pilih koleksi tema Coquette, F1, atau ID License yang sudah tersedia, atau ketik
              tema sendiri agar sistem membuatkan desain strip sesuai layout pilihanmu.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-1">
              <button
                type="button"
                onClick={() => handleStart("camera")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9D174D] hover:bg-[#831843] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A121F] focus-visible:ring-offset-2 text-white px-6 py-3.5 min-h-[44px] text-sm font-bold transition-colors cursor-pointer"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>Mulai Foto Sekarang</span>
              </button>

              <button
                type="button"
                onClick={() => handleStart("upload")}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] focus-visible:ring-offset-2 border border-rose-200 text-[#6E1632] px-6 py-3.5 min-h-[44px] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4 text-[#9D174D]" aria-hidden="true" />
                <span>Unggah dari Galeri</span>
              </button>
            </div>
          </div>

          {/* Custom Theme Form */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleGenerateAndUse}
              className="relative rounded-2xl bg-white border-2 border-dashed border-rose-300 p-5 sm:p-6 shadow-sm flex flex-col gap-4"
            >
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#FDF5F7] px-2 rounded-md">
                <CoquetteBowSvg className="w-8 h-5" />
              </div>

              <div className="flex items-center gap-2.5 pt-1">
                <div className="h-9 w-9 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center">
                  <Palette className="h-4 w-4 text-[#9D174D]" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-[#4A121F]">
                    Buat Tema Strip Sendiri
                  </h2>
                  <p className="text-xs text-[#7F4352]">
                    Ketik nama tema dan pilih format strip
                  </p>
                </div>
              </div>

              <div>
                <label htmlFor="landing-theme-prompt" className="sr-only">
                  Nama tema strip
                </label>
                <input
                  id="landing-theme-prompt"
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Contoh: Coquette Pink, Wanted, Sunset"
                  className="w-full rounded-lg bg-[#FFF9FA] border border-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] px-3.5 py-2.5 text-sm text-[#4A121F] placeholder:text-rose-400"
                />
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih layout cepat">
                {QUICK_LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedLayout(l.id)}
                    className={`rounded-md px-3 py-1.5 min-h-[36px] text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] ${
                      selectedLayout === l.id
                        ? "bg-[#9D174D] text-white"
                        : "bg-rose-50 text-[#7F1D3A] hover:bg-rose-100"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center rounded-xl bg-[#4A121F] hover:bg-[#350B15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] focus-visible:ring-offset-2 text-white px-5 py-3 min-h-[44px] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Generate &amp; Pakai Tema
              </button>
            </form>
          </div>
        </section>

        {/* Template Gallery Section */}
        <section className="max-w-6xl w-full mx-auto px-5 sm:px-8 pb-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#4A121F]">
                Koleksi Template Coquette &amp; Pilihan
              </h2>
              <p className="text-xs sm:text-sm text-[#7F4352]">
                Ukuran dan proporsi cetakan menyesuaikan layout photo strip
              </p>
            </div>
            <span className="text-xs font-semibold text-[#7F1D3A]">
              {TEMPLATE_SHOWCASE.length} template tersedia
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {TEMPLATE_SHOWCASE.map((tpl) => {
              const slotCount = LAYOUT_SLOT_COUNTS[tpl.layout];
              return (
                <div
                  key={tpl.id}
                  className="rounded-xl bg-white border border-rose-200 p-3 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#7F4352]">
                    <span>Gratis</span>
                    <span>{slotCount} foto</span>
                  </div>

                  <div className="rounded-lg bg-[#FDF2F5] border border-dashed border-rose-200 py-3 px-2 flex items-center justify-center min-h-[195px]">
                    <TemplateCanvasThumb spec={tpl} />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-[#4A121F] truncate">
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
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#9D174D] hover:bg-[#831843] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A121F] text-white py-2.5 px-3 min-h-[40px] text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pakai Template</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 border-t border-rose-200/70 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7F4352]">
        <span>TPhotobooth oleh Isaa</span>
        <span>Proses 100% di browser tanpa unggah ke server</span>
      </footer>
    </div>
  );
}
