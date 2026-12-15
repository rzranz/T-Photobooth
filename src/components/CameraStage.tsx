import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Camera,
  FlipHorizontal2,
  RefreshCw,
  RotateCcw,
  Sun,
  Timer,
  Upload,
  Zap,
  ZapOff,
} from "lucide-react";
import { captureVideoFrame, downsampleImageFile } from "../lib/stripRenderer";
import { getLayoutMeta } from "../lib/frames";
import { FILTER_CATALOG } from "../lib/filters";
import { useBoothStore } from "../store/useBoothStore";

export function CameraStage() {
  const layout = useBoothStore((s) => s.layout);
  const photos = useBoothStore((s) => s.photos);
  const activeSlotIndex = useBoothStore((s) => s.activeSlotIndex);
  const filterId = useBoothStore((s) => s.filterId);
  const timerSeconds = useBoothStore((s) => s.timerSeconds);
  const isMirrored = useBoothStore((s) => s.isMirrored);
  const facingMode = useBoothStore((s) => s.facingMode);
  const flashEnabled = useBoothStore((s) => s.flashEnabled);
  const ringLightEnabled = useBoothStore((s) => s.ringLightEnabled);
  const ringLightTone = useBoothStore((s) => s.ringLightTone);

  const setPhotoAt = useBoothStore((s) => s.setPhotoAt);
  const clearPhotoAt = useBoothStore((s) => s.clearPhotoAt);
  const setActiveSlotIndex = useBoothStore((s) => s.setActiveSlotIndex);
  const setFilterId = useBoothStore((s) => s.setFilterId);
  const setTimerSeconds = useBoothStore((s) => s.setTimerSeconds);
  const toggleMirror = useBoothStore((s) => s.toggleMirror);
  const toggleFacingMode = useBoothStore((s) => s.toggleFacingMode);
  const toggleFlash = useBoothStore((s) => s.toggleFlash);
  const toggleRingLight = useBoothStore((s) => s.toggleRingLight);
  const setRingLightTone = useBoothStore((s) => s.setRingLightTone);
  const setStage = useBoothStore((s) => s.setStage);
  const setSourceMode = useBoothStore((s) => s.setSourceMode);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const countdownTimerRef = useRef<number | null>(null);
  const slotFileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(true);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);

  const layoutMeta = getLayoutMeta(layout);
  const activeFilter = FILTER_CATALOG.find((f) => f.id === filterId) ?? FILTER_CATALOG[0];
  const filledCount = photos.filter(Boolean).length;
  const allFilled = filledCount === photos.length;

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      setIsStarting(true);
      setCameraError(null);
      stopStream();

      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Browser tidak mendukung akses kamera. Gunakan mode Unggah Galeri.");
        setIsStarting(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof DOMException && err.name === "NotAllowedError"
              ? "Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser atau gunakan Unggah Galeri."
              : "Kamera tidak tersedia atau sedang digunakan aplikasi lain.";
          setCameraError(msg);
        }
      } finally {
        if (!cancelled) {
          setIsStarting(false);
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (countdownTimerRef.current) {
        window.clearInterval(countdownTimerRef.current);
      }
      stopStream();
    };
  }, [facingMode, stopStream]);

  const executeSnap = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;

    if (flashEnabled) {
      setIsFlashing(true);
      window.setTimeout(() => setIsFlashing(false), 180);
    }

    const dataUrl = captureVideoFrame(video, isMirrored, 1440);
    if (dataUrl) {
      setPhotoAt(activeSlotIndex, dataUrl);
    }
  }, [activeSlotIndex, flashEnabled, isMirrored, setPhotoAt]);

  const handleShutterClick = () => {
    if (countdown !== null || isStarting || cameraError) return;

    if (timerSeconds === 0) {
      executeSnap();
      return;
    }

    let remaining = timerSeconds;
    setCountdown(remaining);
    countdownTimerRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        if (countdownTimerRef.current) {
          window.clearInterval(countdownTimerRef.current);
          countdownTimerRef.current = null;
        }
        setCountdown(null);
        executeSnap();
      } else {
        setCountdown(remaining);
      }
    }, 1000);
  };

  const handleSlotReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await downsampleImageFile(file, 1440);
      setPhotoAt(activeSlotIndex, dataUrl);
    } catch {
      // Ignore invalid file
    }
  };

  const handleProceedToStyling = () => {
    stopStream();
    setStage("styling");
  };

  const cycleTimer = () => {
    const next = timerSeconds === 0 ? 3 : timerSeconds === 3 ? 5 : 0;
    setTimerSeconds(next);
  };

  const ringLightStyle =
    ringLightTone === "warm"
      ? {
          borderColor: "#FFF6E5",
          boxShadow:
            "inset 0 0 70px 44px rgba(255, 240, 212, 0.95), inset 0 0 220px 80px rgba(255, 232, 195, 0.62)",
        }
      : ringLightTone === "cool"
        ? {
            borderColor: "#F0F8FF",
            boxShadow:
              "inset 0 0 70px 44px rgba(230, 244, 255, 0.95), inset 0 0 220px 80px rgba(214, 238, 255, 0.62)",
          }
        : {
            borderColor: "#FFFFFF",
            boxShadow:
              "inset 0 0 70px 44px rgba(255, 255, 255, 0.96), inset 0 0 220px 80px rgba(255, 255, 255, 0.65)",
          };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:gap-8 w-full max-w-6xl mx-auto">
      {/* MacBook-style Screen Edge Ring Light Overlay */}
      {ringLightEnabled && (
        <div
          aria-hidden="true"
          style={ringLightStyle}
          className="fixed inset-0 z-40 pointer-events-none border-[24px] sm:border-[40px] rounded-[20px] sm:rounded-[32px] transition-all duration-200"
        />
      )}

      {/* Screen Flash Overlay */}
      {isFlashing && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-50 bg-white pointer-events-none transition-opacity duration-150"
        />
      )}

      {/* Left / Top 70%: Live Viewfinder */}
      <div className="lg:col-span-7 flex flex-col gap-3">
        <div className="relative w-full overflow-hidden rounded-2xl bg-[#18181B] border border-white/10 aspect-[4/3] sm:aspect-[4/3] flex items-center justify-center">
          {/* Active Slot Badge */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-2 rounded-full bg-[#0B0B0D]/80 backdrop-blur-md px-3 py-1.5 border border-white/10">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAFAFA]">
              Slot 0{activeSlotIndex + 1} / 0{photos.length}
            </span>
          </div>

          {/* Layout Pill */}
          <div className="absolute top-3 right-3 z-20 rounded-full bg-[#0B0B0D]/80 backdrop-blur-md px-3 py-1.5 border border-white/10">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#A1A1AA]">
              {layoutMeta.name}
            </span>
          </div>

          {cameraError ? (
            <div className="flex flex-col items-center justify-center text-center px-6 py-10 gap-4">
              <div className="h-12 w-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                <Camera className="h-5 w-5 text-[#A1A1AA]" />
              </div>
              <p className="text-sm text-[#A1A1AA] max-w-sm leading-relaxed">{cameraError}</p>
              <button
                type="button"
                onClick={() => {
                  stopStream();
                  setSourceMode("upload");
                }}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090B] hover:bg-zinc-200 transition-colors cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                Pindah ke Unggah Galeri
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  filter: activeFilter.cssPreview,
                  transform: isMirrored ? "scaleX(-1)" : "none",
                }}
                className="h-full w-full object-cover transition-transform duration-200"
              />

              {/* Subtle rule-of-thirds studio guide */}
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-15">
                <div className="border-r border-b border-white/40" />
                <div className="border-r border-b border-white/40" />
                <div className="border-b border-white/40" />
                <div className="border-r border-b border-white/40" />
                <div className="border-r border-b border-white/40" />
                <div className="border-b border-white/40" />
                <div className="border-r border-white/40" />
                <div className="border-r border-white/40" />
                <div />
              </div>

              {isStarting && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0B0B0D]/80">
                  <span className="text-xs font-medium uppercase tracking-[0.18em] text-[#A1A1AA]">
                    Menyiapkan Kamera...
                  </span>
                </div>
              )}

              {countdown !== null && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
                  <span className="text-7xl sm:text-8xl font-black tracking-tight text-white drop-shadow-md">
                    {countdown}
                  </span>
                </div>
              )}
            </>
          )}
        </div>

        {/* Thumb-Zone Camera Controls */}
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-[#18181B] border border-white/10 px-3 py-3 sm:px-5">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={cycleTimer}
              title="Atur Timer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
            >
              <Timer className="h-4 w-4 text-[#A1A1AA]" />
              <span>{timerSeconds}s</span>
            </button>

            <button
              type="button"
              onClick={toggleMirror}
              title="Mirror Horizontal"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                isMirrored
                  ? "bg-white/15 border-white/25 text-white"
                  : "bg-white/5 border-white/10 text-[#A1A1AA] hover:bg-white/10"
              }`}
            >
              <FlipHorizontal2 className="h-4 w-4" />
              <span className="hidden sm:inline">Mirror</span>
            </button>

            <button
              type="button"
              onClick={toggleFlash}
              title="Screen Flash"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                flashEnabled
                  ? "bg-white/15 border-white/25 text-white"
                  : "bg-white/5 border-white/10 text-[#A1A1AA] hover:bg-white/10"
              }`}
            >
              {flashEnabled ? <Zap className="h-4 w-4" /> : <ZapOff className="h-4 w-4" />}
              <span className="hidden sm:inline">Flash</span>
            </button>

            <button
              type="button"
              onClick={toggleRingLight}
              aria-pressed={ringLightEnabled}
              title="Ring Light (Efek Cahaya Layar MacBook)"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                ringLightEnabled
                  ? "bg-amber-200 border-amber-100 text-[#09090B] font-semibold"
                  : "bg-white/5 border-white/10 text-[#A1A1AA] hover:bg-white/10"
              }`}
            >
              <Sun className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Ring Light</span>
            </button>
          </div>

          {/* Primary Shutter Button */}
          <button
            type="button"
            onClick={handleShutterClick}
            disabled={isStarting || !!cameraError || countdown !== null}
            aria-label="Ambil Foto"
            className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-[#09090B] hover:scale-105 active:scale-95 disabled:opacity-40 disabled:pointer-events-none transition-transform cursor-pointer ring-4 ring-white/20"
          >
            <span className="h-11 w-11 rounded-full border-2 border-[#09090B]/20 flex items-center justify-center">
              <Camera className="h-5 w-5" />
            </span>
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={toggleFacingMode}
              title="Ganti Kamera Depan/Belakang"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-4 w-4 text-[#A1A1AA]" />
              <span className="hidden sm:inline">
                {facingMode === "user" ? "Depan" : "Belakang"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => slotFileInputRef.current?.click()}
              title="Isi Slot Ini dari Galeri"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-2 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
            >
              <Upload className="h-4 w-4 text-[#A1A1AA]" />
            </button>
            <input
              ref={slotFileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleSlotReplaceFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Live 1-Tap Filter Bar + Ring Light Tone */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#18181B] border border-white/10 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA] mr-1">
              Filter:
            </span>
            {FILTER_CATALOG.map((f) => {
              const active = f.id === filterId;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterId(f.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                    active
                      ? "bg-white text-[#09090B] border-white font-semibold"
                      : "bg-[#0B0B0D] text-[#FAFAFA] border-white/10 hover:border-white/25"
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-black/20 shrink-0"
                    style={{ backgroundColor: f.swatchColor }}
                  />
                  <span>{f.name}</span>
                </button>
              );
            })}
          </div>

          {ringLightEnabled && (
            <div className="flex items-center gap-1.5 border-t sm:border-t-0 sm:border-l border-white/10 pt-2 sm:pt-0 sm:pl-3 w-full sm:w-auto">
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-200 mr-1">
                Cahaya:
              </span>
              {(
                [
                  { id: "natural", label: "Netral" },
                  { id: "warm", label: "Hangat" },
                  { id: "cool", label: "Sejuk" },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setRingLightTone(t.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                    ringLightTone === t.id
                      ? "bg-amber-200 text-[#09090B]"
                      : "bg-[#0B0B0D] text-[#A1A1AA] hover:text-white border border-white/10"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right / Bottom 30%: Slot Strip & Retake Panel */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-2xl bg-[#18181B] border border-white/10 p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                Slot Pratinjau
              </p>
              <h2 className="text-base font-bold tracking-tight text-[#FAFAFA] mt-0.5">
                {filledCount} dari {photos.length} Foto Terisi
              </h2>
            </div>
            <span className="text-xs font-medium text-[#A1A1AA]">
              Klik slot untuk retake
            </span>
          </div>

          {/* Slot Grid */}
          <div
            className={`grid gap-2.5 ${
              photos.length === 1
                ? "grid-cols-1 max-w-[220px] mx-auto w-full"
                : photos.length === 2
                  ? "grid-cols-2"
                  : photos.length === 3
                    ? "grid-cols-3 lg:grid-cols-2"
                    : photos.length === 6
                      ? "grid-cols-3 lg:grid-cols-2"
                      : "grid-cols-4 lg:grid-cols-2"
            }`}
          >
            {photos.map((src, idx) => {
              const isSelected = idx === activeSlotIndex;
              return (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  onClick={() => setActiveSlotIndex(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setActiveSlotIndex(idx);
                  }}
                  className={`group relative overflow-hidden rounded-xl border aspect-[4/3] bg-[#0B0B0D] transition-all cursor-pointer ${
                    isSelected
                      ? "border-white ring-2 ring-white/25"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  {src ? (
                    <>
                      <img
                        src={src}
                        alt={`Slot ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          clearPhotoAt(idx);
                        }}
                        title={`Hapus & Retake Slot ${idx + 1}`}
                        className="absolute top-1.5 right-1.5 rounded-full bg-black/75 p-1.5 text-white opacity-90 hover:bg-black transition-opacity cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-1">
                      <span className="text-xs font-bold tracking-[0.16em] text-[#A1A1AA]">
                        0{idx + 1}
                      </span>
                      <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
                        {isSelected ? "Aktif" : "Kosong"}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Navigation Footer */}
        <div className="flex flex-col gap-2.5 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={handleProceedToStyling}
            disabled={filledCount === 0}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[#09090B] hover:bg-zinc-200 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <span>
              {allFilled ? "Lanjut ke Styling & Frame" : `Lanjut (${filledCount}/${photos.length} Foto)`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              stopStream();
              setStage("setup");
            }}
            className="w-full rounded-xl bg-transparent hover:bg-white/5 border border-white/10 px-4 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
          >
            Kembali ke Setup Layout
          </button>
        </div>
      </div>
    </div>
  );
}
