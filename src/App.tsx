import { ArrowRight, Camera, ShieldCheck, Upload } from "lucide-react";
import { CameraStage } from "./components/CameraStage";
import { FramePicker } from "./components/FramePicker";
import { LandingPage } from "./components/LandingPage";
import { PrintStageLazy } from "./components/PrintStageLazy";
import { UploadStage } from "./components/UploadStage";
import { LAYOUT_CATALOG } from "./lib/frames";
import { useBoothStore } from "./store/useBoothStore";
import type { LayoutId, StageId } from "./types/booth";

const STAGES: { id: StageId; num: string; label: string }[] = [
  { id: "setup", num: "01", label: "Setup" },
  { id: "capture", num: "02", label: "Capture" },
  { id: "styling", num: "03", label: "Style" },
  { id: "print", num: "04", label: "Print" },
];

function LayoutSilhouette({ layoutId }: { layoutId: LayoutId }) {
  if (layoutId === "strip-4") {
    return (
      <div className="flex flex-col gap-1 w-7 h-16 p-1 rounded border border-white/20 bg-[#0B0B0D]">
        <div className="flex-1 rounded-[1px] bg-white/20" />
        <div className="flex-1 rounded-[1px] bg-white/20" />
        <div className="flex-1 rounded-[1px] bg-white/20" />
        <div className="flex-1 rounded-[1px] bg-white/20" />
      </div>
    );
  }
  if (layoutId === "grid-2x2") {
    return (
      <div className="grid grid-cols-2 gap-1 w-12 h-14 p-1.5 rounded border border-white/20 bg-[#0B0B0D]">
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
      </div>
    );
  }
  if (layoutId === "duo-2") {
    return (
      <div className="flex flex-col gap-1.5 w-9 h-14 p-1.5 rounded border border-white/20 bg-[#0B0B0D]">
        <div className="flex-1 rounded-[1px] bg-white/20" />
        <div className="flex-1 rounded-[1px] bg-white/20" />
      </div>
    );
  }
  if (layoutId === "strip-3") {
    return (
      <div className="flex flex-col gap-1 w-8 h-16 p-1 rounded border border-white/20 bg-[#0B0B0D]">
        <div className="flex-1 rounded-[1px] bg-white/20" />
        <div className="flex-1 rounded-[1px] bg-white/20" />
        <div className="flex-1 rounded-[1px] bg-white/20" />
      </div>
    );
  }
  if (layoutId === "grid-3x2") {
    return (
      <div className="grid grid-cols-2 gap-1 w-11 h-16 p-1.5 rounded border border-white/20 bg-[#0B0B0D]">
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
        <div className="rounded-[1px] bg-white/20" />
      </div>
    );
  }
  if (layoutId === "bento-3") {
    return (
      <div className="flex flex-col gap-1 w-12 h-14 p-1.5 rounded border border-white/20 bg-[#0B0B0D]">
        <div className="flex-1 rounded-[1px] bg-white/25" />
        <div className="grid grid-cols-2 gap-1 flex-1">
          <div className="rounded-[1px] bg-white/20" />
          <div className="rounded-[1px] bg-white/20" />
        </div>
      </div>
    );
  }
  return (
    <div className="flex flex-col w-11 h-14 p-1.5 pb-3 rounded border border-white/20 bg-[#0B0B0D]">
      <div className="flex-1 rounded-[1px] bg-white/20" />
    </div>
  );
}

export function App() {
  const stage = useBoothStore((s) => s.stage);
  const layout = useBoothStore((s) => s.layout);
  const sourceMode = useBoothStore((s) => s.sourceMode);
  const photos = useBoothStore((s) => s.photos);

  const setStage = useBoothStore((s) => s.setStage);
  const setLayout = useBoothStore((s) => s.setLayout);
  const setSourceMode = useBoothStore((s) => s.setSourceMode);

  const hasAnyPhoto = photos.some(Boolean);
  const currentStageIndex = STAGES.findIndex((s) => s.id === stage);

  if (stage === "landing") {
    return <LandingPage />;
  }

  const canNavigateTo = (target: StageId, idx: number): boolean => {
    if (target === "setup" || target === "capture") return true;
    if (idx <= currentStageIndex) return true;
    return hasAnyPhoto;
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#0B0B0D] text-[#FAFAFA]">
      {/* Studio Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0B0D]/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setStage("landing")}
            className="flex items-baseline gap-2 cursor-pointer"
          >
            <span className="text-base sm:text-lg font-black tracking-[-0.03em] text-white">
              TPHOTOBOOTH
            </span>
            <span className="hidden sm:inline text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA]">
              STUDIO
            </span>
          </button>

          {/* 4-Stage Linear Stepper */}
          <nav aria-label="Tahapan Studio" className="flex items-center gap-1 sm:gap-2">
            {STAGES.map((s, idx) => {
              const active = s.id === stage;
              const unlocked = canNavigateTo(s.id, idx);
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && setStage(s.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 sm:px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "bg-white text-[#09090B]"
                      : unlocked
                        ? "text-[#A1A1AA] hover:text-white hover:bg-white/5 cursor-pointer"
                        : "text-zinc-700 cursor-not-allowed"
                  }`}
                >
                  <span>{s.num}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 px-4 sm:px-6 py-5 sm:py-8 flex flex-col justify-center">
        {stage === "setup" && (
          <div className="w-full max-w-4xl mx-auto flex flex-col gap-7 sm:gap-9">
            {/* Minimal Studio Heading */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A1A1AA] mb-1.5">
                  Direct-to-Studio • Zero Upload
                </p>
                <h1 className="text-2xl sm:text-4xl font-black tracking-[-0.03em] text-[#FAFAFA]">
                  PILIH LAYOUT & SUMBER FOTO
                </h1>
              </div>
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A1A1AA]">
                <ShieldCheck className="h-4 w-4 text-[#10B981]" />
                <span>100% Diproses di Browser</span>
              </div>
            </div>

            {/* Step 1: 4 Layouts */}
            <section className="flex flex-col gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                01. Format Strip
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {LAYOUT_CATALOG.map((item) => {
                  const selected = item.id === layout;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLayout(item.id)}
                      className={`flex flex-col items-center justify-between gap-3 rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                        selected
                          ? "bg-white/10 border-white ring-1 ring-white/30"
                          : "bg-[#18181B] border-white/10 hover:border-white/25"
                      }`}
                    >
                      <div className="h-16 flex items-center justify-center">
                        <LayoutSilhouette layoutId={item.id} />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#FAFAFA]">{item.name}</p>
                        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#A1A1AA] mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Source Mode */}
            <section className="flex flex-col gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                02. Sumber Foto
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSourceMode("camera")}
                  className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    sourceMode === "camera"
                      ? "bg-white/10 border-white ring-1 ring-white/30"
                      : "bg-[#18181B] border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="h-11 w-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <Camera className="h-5 w-5 text-[#FAFAFA]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#FAFAFA]">Kamera Live</p>
                    <p className="text-xs text-[#A1A1AA] mt-0.5">
                      Timer 0/3/5s, mirror akurat, & screen flash
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setSourceMode("upload")}
                  className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                    sourceMode === "upload"
                      ? "bg-white/10 border-white ring-1 ring-white/30"
                      : "bg-[#18181B] border-white/10 hover:border-white/25"
                  }`}
                >
                  <div className="h-11 w-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <Upload className="h-5 w-5 text-[#FAFAFA]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#FAFAFA]">Unggah Galeri</p>
                    <p className="text-xs text-[#A1A1AA] mt-0.5">
                      Pilih foto lokal, auto-resize aman memori
                    </p>
                  </div>
                </button>
              </div>
            </section>

            {/* Primary Start CTA */}
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setStage("capture")}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 rounded-xl bg-white px-7 py-3.5 text-sm font-semibold text-[#09090B] hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <span>Masuk ke Ruang Studio</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {stage === "capture" && (sourceMode === "camera" ? <CameraStage /> : <UploadStage />)}
        {stage === "styling" && <FramePicker />}
        {stage === "print" && <PrintStageLazy />}
      </main>
    </div>
  );
}

export default App;
