import { ArrowRight, Camera, Heart, Sparkles, Upload } from "lucide-react";
import { useBoothStore } from "../store/useBoothStore";

export function LandingPage() {
  const setStage = useBoothStore((s) => s.setStage);
  const setSourceMode = useBoothStore((s) => s.setSourceMode);

  const handleStart = (mode: "camera" | "upload") => {
    setSourceMode(mode);
    setStage("setup");
  };

  return (
    <div className="relative min-h-dvh w-full overflow-hidden bg-gradient-to-b from-[#FFF9FB] via-[#FFF0F6] to-[#FFE4EF] text-[#3B1726] flex flex-col justify-between">
      {/* Cute Pastel Polka / Dot Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage: "radial-gradient(#F472B6 1.25px, transparent 1.25px)",
          backgroundSize: "26px 26px",
        }}
      />

      {/* Soft Dreamy Pink Blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#FBCFE8]/70 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -right-24 h-96 w-96 rounded-full bg-[#F9A8D4]/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#FCE7F3]/90 blur-3xl"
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
          <span>100% Private • No Watermark</span>
        </span>
      </header>

      {/* Center Hero */}
      <main className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 py-10 sm:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left: Cute Greeting & CTA */}
        <div className="lg:col-span-7 flex flex-col items-start gap-5">
          <div className="inline-flex items-center gap-2 rounded-full bg-pink-100/90 border border-pink-200 px-3.5 py-1 text-xs font-semibold text-pink-700">
            <Sparkles className="h-3.5 w-3.5 text-pink-500" />
            <span>Cute Studio • F1 • License • Gen-Z Frames</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-[3.25rem] font-black tracking-[-0.03em] leading-[1.12] text-[#3B1726]">
            Hai ini Photobooth buatann Isaa, selamat mencoba yaa
          </h1>

          <p className="text-sm sm:text-base font-medium text-[#7A445A] max-w-xl leading-relaxed">
            Ambil foto langsung pakai kamera atau unggah dari galeri, pilih layout kekinian
            (3-Cut, 4-Cut, Bento, 6-Cut), hias dengan frame F1, ID License, hingga Coquette &amp;
            Matcha ala Gen Z, lalu cetak 3D!
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto pt-2">
            <button
              type="button"
              onClick={() => handleStart("camera")}
              className="inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#EC4899] hover:bg-[#DB2777] text-white px-7 py-4 text-sm font-bold shadow-lg shadow-pink-500/25 transition-all hover:-translate-y-0.5 cursor-pointer"
            >
              <Camera className="h-4 w-4" />
              <span>Mulai Foto Sekarang</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => handleStart("upload")}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white/90 hover:bg-white border border-pink-200 text-[#831843] px-6 py-4 text-sm font-semibold shadow-sm transition-all cursor-pointer"
            >
              <Upload className="h-4 w-4 text-pink-500" />
              <span>Unggah dari Galeri</span>
            </button>
          </div>
        </div>

        {/* Right: Cute Floating Photostrip Mockup Cards */}
        <div className="lg:col-span-5 flex items-center justify-center">
          <div className="relative w-full max-w-[340px] h-[360px] sm:h-[400px] flex items-center justify-center">
            {/* Back Tilted Card: F1 / License Vibe */}
            <div className="absolute right-2 sm:right-4 top-6 w-44 sm:w-48 rounded-2xl bg-white border-2 border-pink-200 p-3 shadow-xl rotate-6 transition-transform hover:rotate-3">
              <div className="rounded-lg bg-[#1E3A8A] px-2.5 py-1.5 text-[9px] font-extrabold tracking-[0.14em] text-white flex items-center justify-between">
                <span>ID LICENSE</span>
                <span className="text-amber-300">★</span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-1.5">
                <div className="aspect-square rounded-md bg-gradient-to-br from-pink-100 to-sky-100 border border-pink-200/70" />
                <div className="aspect-square rounded-md bg-gradient-to-br from-sky-100 to-pink-100 border border-pink-200/70" />
              </div>
              <div className="mt-2.5 h-2 w-24 rounded-full bg-pink-100" />
              <div className="mt-1.5 h-1.5 w-16 rounded-full bg-sky-100" />
            </div>

            {/* Front Tilted Card: Coquette Pink Strip */}
            <div className="relative z-10 -left-5 sm:-left-6 w-48 sm:w-52 rounded-2xl bg-[#FFF1F5] border-2 border-dashed border-pink-400 p-3.5 shadow-2xl -rotate-6 transition-transform hover:-rotate-2">
              <div className="flex items-center justify-center gap-1.5 text-pink-500 mb-2">
                <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
                <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-pink-700">
                  ISAA STUDIO
                </span>
                <Heart className="h-3.5 w-3.5 fill-pink-400 text-pink-400" />
              </div>
              <div className="flex flex-col gap-2">
                <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-white via-pink-100 to-rose-100 border-2 border-white shadow-inner flex items-center justify-center">
                  <Sparkles className="h-5 w-5 text-pink-400" />
                </div>
                <div className="aspect-[4/3] rounded-xl bg-gradient-to-br from-rose-50 via-pink-100 to-white border-2 border-white shadow-inner flex items-center justify-center">
                  <Camera className="h-5 w-5 text-pink-400" />
                </div>
              </div>
              <p className="mt-2.5 text-center text-[10px] font-black tracking-[0.16em] text-pink-800">
                COQUETTE BOW
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Subtle Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto px-5 sm:px-8 pb-6 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#8C4A64]">
        <span>♡ Dibuat khusus oleh Isaa • Client-Side Studio</span>
        <span>7 Layout Trendy • 16 Procedural Frames • 3D Print</span>
      </footer>
    </div>
  );
}
