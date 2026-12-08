import { useCallback, useEffect, useRef, useState } from "react";
import { Camera, ChevronLeft, ChevronRight, Palette, Upload } from "lucide-react";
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
  sampleImageUrl?: string;
}

const TEMPLATE_SHOWCASE: TemplateCardSpec[] = [
  {
    id: "coquette-knit-real",
    name: "Knit & Bow",
    subtitle: "Cable Knit Lace, Coquette",
    layout: "strip-4",
    frameId: "custom-auto",
    titleText: "TPHOTOBOOTH",
    customTheme: COQUETTE_THEMES[3].theme,
    sampleImageUrl: "/images/sample-coquette-strip.jpg",
  },
  {
    id: "f1-real",
    name: "F1 Paddock Pass",
    subtitle: "Racing Telemetry",
    layout: "strip-4",
    frameId: "f1-paddock",
    titleText: "TPHOTOBOOTH",
    sampleImageUrl: "/images/sample-f1-strip.jpg",
  },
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

function TemplatePreviewMedia({ spec }: { spec: TemplateCardSpec }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (spec.sampleImageUrl) return;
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

  if (spec.sampleImageUrl) {
    return (
      <img
        src={spec.sampleImageUrl}
        alt={`Contoh hasil cetakan ${spec.name}`}
        width={220}
        height={320}
        className="h-52 sm:h-56 w-auto max-w-full rounded-md shadow-sm object-contain pointer-events-none select-none"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="h-52 sm:h-56 w-auto max-w-full rounded-md shadow-sm object-contain pointer-events-none"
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

  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);

  const updateCarousel3D = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackRect = track.getBoundingClientRect();
    const centerX = trackRect.left + trackRect.width / 2;

    cardRefs.current.forEach((card) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const norm = (cardCenter - centerX) / Math.max(rect.width, 220);
      const clamped = Math.max(-1.8, Math.min(1.8, norm));
      const rotateY = Math.max(-30, Math.min(30, clamped * -20));
      const scale = Math.max(0.84, 1 - Math.abs(clamped) * 0.11);
      const translateZ = -Math.abs(clamped) * 44;
      const opacity = Math.max(0.62, 1 - Math.abs(clamped) * 0.2);

      card.style.transform = `perspective(1100px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      card.style.opacity = String(opacity);
    });
  }, []);

  useEffect(() => {
    updateCarousel3D();
    window.addEventListener("resize", updateCarousel3D);
    return () => {
      window.removeEventListener("resize", updateCarousel3D);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [updateCarousel3D]);

  const handleTrackScroll = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(updateCarousel3D);
  };

  const scrollCarouselBy = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: dir * 270, behavior: "smooth" });
  };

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
    <div className="min-h-dvh w-full overflow-x-hidden bg-gradient-to-b from-[#FFFFFF] via-[#FFF4F8] to-[#FCE7EE] text-[#4A121F]">
      {/* Scalloped Coquette Lace Top Ribbon */}
      <div
        aria-hidden="true"
        className="h-3.5 w-full bg-[#FBCFE8]/40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 12px 0px, #FFFFFF 10px, transparent 11px)",
          backgroundSize: "24px 14px",
        }}
      />

      {/* Clean Editorial Header */}
      <header className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-5 pb-3 flex items-center justify-between border-b border-rose-200/70">
        <div className="flex items-center gap-2.5">
          <CoquetteBowSvg className="w-6 h-4" />
          <span className="text-sm sm:text-base font-black tracking-tight text-[#4A121F]">
            TPhotobooth
          </span>
        </div>

        <span className="text-[11px] sm:text-xs font-medium text-[#7F4352]">
          Proses di browser, tanpa watermark
        </span>
      </header>

      <main>
        {/* Asymmetric White Semi-Pink Coquette Hero */}
        <section className="max-w-6xl w-full mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Column: Greeting, CTAs, and Custom Theme Generator */}
          <div className="lg:col-span-6 flex flex-col items-start gap-5 order-2 lg:order-1">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.85rem] font-black tracking-[-0.03em] leading-[1.12] text-[#4A121F]">
              Hai ini Photobooth buatann Isaa, selamat mencoba yaa
            </h1>

            <p className="text-sm sm:text-base text-[#6E3444] max-w-lg leading-relaxed">
              Pilih template Coquette, F1, atau ID License di bawah, atur posisi foto dan
              ukurannya sesuka hati, lalu cetak 3D langsung dari browser.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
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

            {/* Compact Custom Theme Auto-Generator */}
            <form
              onSubmit={handleGenerateAndUse}
              className="w-full rounded-2xl bg-white border border-rose-200 p-4 sm:p-5 shadow-xs flex flex-col gap-3 mt-1"
            >
              <div className="flex items-center gap-2">
                <Palette className="h-4 w-4 text-[#9D174D]" aria-hidden="true" />
                <h2 className="text-xs sm:text-sm font-extrabold text-[#4A121F]">
                  Buat Tema Strip Sendiri
                </h2>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <label htmlFor="landing-theme-prompt" className="sr-only">
                  Nama tema strip
                </label>
                <input
                  id="landing-theme-prompt"
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ketik tema (Coquette, Wanted, Sunset...)"
                  className="flex-1 min-w-0 rounded-lg bg-[#FFF8FA] border border-rose-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] px-3.5 py-2.5 text-sm text-[#4A121F] placeholder:text-rose-400"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-[#4A121F] hover:bg-[#350B15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] text-white px-4 py-2.5 min-h-[44px] text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  Generate
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pilih layout cepat">
                {QUICK_LAYOUTS.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedLayout(l.id)}
                    className={`rounded-md px-2.5 py-1 min-h-[32px] text-[11px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] ${
                      selectedLayout === l.id
                        ? "bg-[#9D174D] text-white"
                        : "bg-rose-50 text-[#7F1D3A] hover:bg-rose-100"
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </form>
          </div>

          {/* Right Column: Isaa Cameo Portrait + Real Sample Photo Strips */}
          <div className="lg:col-span-6 flex items-center justify-center order-1 lg:order-2">
            <div className="relative w-full max-w-[440px] flex items-center justify-center py-4">
              {/* Left Sample Strip (Coquette Knit & Bow) */}
              <div className="hidden sm:block absolute left-0 md:left-2 top-8 w-24 md:w-28 rounded-lg bg-white p-1.5 border border-rose-200 shadow-md -rotate-8 z-0">
                <img
                  src="/images/sample-coquette-strip.jpg"
                  alt="Contoh hasil cetakan strip Coquette"
                  width={120}
                  height={360}
                  className="w-full h-auto rounded object-cover"
                />
              </div>

              {/* Center Coquette Cameo Frame with Isaa Avatar */}
              <div className="relative z-10 w-56 sm:w-64 rounded-t-full rounded-b-3xl bg-white border-2 border-dashed border-rose-300 p-3 pb-4 shadow-md flex flex-col items-center">
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-white px-2 rounded-md">
                  <CoquetteBowSvg className="w-9 h-6" />
                </div>
                <div className="w-full aspect-square rounded-t-full rounded-b-2xl bg-[#FFF5F8] overflow-hidden flex items-end justify-center border border-rose-100">
                  <img
                    src="/images/isaa-avatar.jpg"
                    alt="Ilustrasi Isaa pemilik TPhotobooth"
                    width={480}
                    height={480}
                    fetchPriority="high"
                    className="w-full h-full object-cover object-top mix-blend-multiply"
                  />
                </div>
                <p className="mt-3 text-xs font-extrabold tracking-widest uppercase text-[#9D174D]">
                  Isaa Studio
                </p>
              </div>

              {/* Right Sample Strip (F1 Paddock) */}
              <div className="hidden sm:block absolute right-0 md:right-2 bottom-4 w-24 md:w-28 rounded-lg bg-white p-1.5 border border-rose-200 shadow-md rotate-8 z-0">
                <img
                  src="/images/sample-f1-strip.jpg"
                  alt="Contoh hasil cetakan strip F1 Paddock"
                  width={120}
                  height={360}
                  className="w-full h-auto rounded object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 3D Horizontal Scroll Template Gallery */}
        <section className="w-full pt-4 pb-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-8 flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#4A121F]">
                Pilih Template Cetakan
              </h2>
              <p className="text-xs sm:text-sm text-[#7F4352]">
                Geser ke samping untuk melihat pratinjau 3D setiap template
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollCarouselBy(-1)}
                aria-label="Geser template ke kiri"
                className="h-10 w-10 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 flex items-center justify-center text-[#4A121F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarouselBy(1)}
                aria-label="Geser template ke kanan"
                className="h-10 w-10 rounded-xl bg-white hover:bg-rose-50 border border-rose-200 flex items-center justify-center text-[#4A121F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D174D] cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* 3D Coverflow Scroll Track */}
          <div
            ref={trackRef}
            onScroll={handleTrackScroll}
            className="flex items-stretch gap-5 sm:gap-6 overflow-x-auto snap-x snap-mandatory no-scrollbar py-6 px-6 sm:px-[max(2rem,calc(50%-140px))]"
            style={{ perspective: "1200px" }}
          >
            {TEMPLATE_SHOWCASE.map((tpl, idx) => {
              const slotCount = LAYOUT_SLOT_COUNTS[tpl.layout];
              return (
                <div
                  key={tpl.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  className="snap-center shrink-0 w-[236px] sm:w-[260px] rounded-2xl bg-white border border-rose-200 p-3.5 shadow-sm flex flex-col justify-between gap-3 transition-[box-shadow] duration-200 hover:shadow-md will-change-transform"
                  style={{ transformStyle: "preserve-3d" }}
                >
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#7F4352]">
                    <span>{tpl.sampleImageUrl ? "Contoh Nyata" : "Template"}</span>
                    <span>{slotCount} foto</span>
                  </div>

                  <div className="rounded-xl bg-[#FDF2F5] border border-dashed border-rose-200 py-3 px-2 flex items-center justify-center min-h-[228px]">
                    <TemplatePreviewMedia spec={tpl} />
                  </div>

                  <div className="flex flex-col gap-2.5">
                    <div>
                      <h3 className="text-sm font-extrabold text-[#4A121F] truncate">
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
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#9D174D] hover:bg-[#831843] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4A121F] text-white py-2.5 px-3 min-h-[42px] text-xs font-bold transition-colors cursor-pointer"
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
      <footer className="max-w-6xl w-full mx-auto px-4 sm:px-8 py-6 border-t border-rose-200/70 flex flex-wrap items-center justify-between gap-2 text-xs text-[#7F4352]">
        <span>TPhotobooth oleh Isaa</span>
        <span>Proses 100% di browser tanpa unggah ke server</span>
      </footer>
    </div>
  );
}
