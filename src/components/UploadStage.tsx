import { useRef, useState } from "react";
import { ArrowRight, Camera, ImagePlus, RotateCcw, Upload } from "lucide-react";
import { getLayoutMeta } from "../lib/frames";
import { downsampleImageFile } from "../lib/stripRenderer";
import { useBoothStore } from "../store/useBoothStore";

export function UploadStage() {
  const layout = useBoothStore((s) => s.layout);
  const photos = useBoothStore((s) => s.photos);
  const activeSlotIndex = useBoothStore((s) => s.activeSlotIndex);

  const setPhotoAt = useBoothStore((s) => s.setPhotoAt);
  const clearPhotoAt = useBoothStore((s) => s.clearPhotoAt);
  const setActiveSlotIndex = useBoothStore((s) => s.setActiveSlotIndex);
  const setStage = useBoothStore((s) => s.setStage);
  const setSourceMode = useBoothStore((s) => s.setSourceMode);

  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const singleInputRef = useRef<HTMLInputElement | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const layoutMeta = getLayoutMeta(layout);
  const filledCount = photos.filter(Boolean).length;
  const allFilled = filledCount === photos.length;

  const processFiles = async (fileList: FileList | File[], startSlot?: number) => {
    const files = Array.from(fileList).filter((f) => f.type.startsWith("image/"));
    if (files.length === 0) {
      setErrorMsg("Pilih file gambar (JPG, PNG, atau WebP).");
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      if (typeof startSlot === "number") {
        const dataUrl = await downsampleImageFile(files[0], 1440);
        setPhotoAt(startSlot, dataUrl);
      } else {
        // Fill empty slots first, or overwrite from slot 0
        const current = [...photos];
        let fileIdx = 0;
        for (let i = 0; i < current.length && fileIdx < files.length; i++) {
          if (current[i] === null) {
            const dataUrl = await downsampleImageFile(files[fileIdx], 1440);
            setPhotoAt(i, dataUrl);
            fileIdx++;
          }
        }
        // If user uploaded more and slots were already filled, replace sequentially from activeSlotIndex
        let slotCursor = activeSlotIndex;
        while (fileIdx < files.length && slotCursor < current.length) {
          const dataUrl = await downsampleImageFile(files[fileIdx], 1440);
          setPhotoAt(slotCursor, dataUrl);
          fileIdx++;
          slotCursor++;
        }
      }
    } catch {
      setErrorMsg("Gagal memproses gambar. Pastikan format foto didukung.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      processFiles(e.dataTransfer.files);
    }
  };

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:gap-8 w-full max-w-6xl mx-auto">
      {/* Left / Top: Dropzone */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => multiInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") multiInputRef.current?.click();
          }}
          className={`flex flex-col items-center justify-center text-center rounded-2xl border-2 border-dashed px-6 py-14 sm:py-20 transition-all cursor-pointer ${
            isDragging
              ? "border-white bg-white/10"
              : "border-white/15 bg-[#18181B] hover:border-white/30"
          }`}
        >
          <div className="h-14 w-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-4">
            <ImagePlus className="h-6 w-6 text-[#FAFAFA]" />
          </div>
          <h2 className="text-lg font-bold tracking-tight text-[#FAFAFA]">
            {isProcessing ? "Mengoptimalkan Resolusi..." : "Pilih atau Tarik Foto ke Sini"}
          </h2>
          <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-md mt-2 leading-relaxed">
            Unggah hingga {photos.length} foto (JPG, PNG, WebP). Sistem otomatis menyesuaikan
            ukuran ke 1440px agar ringan & aman di memori ponsel.
          </p>

          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#09090B]">
            <Upload className="h-4 w-4" />
            <span>Pilih dari Galeri</span>
          </div>

          <input
            ref={multiInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              if (e.target.files?.length) processFiles(e.target.files);
              e.target.value = "";
            }}
            className="hidden"
          />
        </div>

        {errorMsg && (
          <p className="text-xs font-medium text-amber-400 px-1">{errorMsg}</p>
        )}

        <div className="flex items-center justify-between rounded-2xl bg-[#18181B] border border-white/10 px-4 py-3">
          <span className="text-xs text-[#A1A1AA]">
            Ingin ambil langsung pakai kamera?
          </span>
          <button
            type="button"
            onClick={() => setSourceMode("camera")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 text-xs font-medium text-[#FAFAFA] transition-colors cursor-pointer"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Kamera Live</span>
          </button>
        </div>
      </div>

      {/* Right / Bottom: Slot Preview & Individual Replace */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-2xl bg-[#18181B] border border-white/10 p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
                {layoutMeta.name}
              </p>
              <h3 className="text-base font-bold tracking-tight text-[#FAFAFA] mt-0.5">
                {filledCount} dari {photos.length} Foto Siap
              </h3>
            </div>
            <span className="text-xs text-[#A1A1AA]">Klik slot untuk ganti</span>
          </div>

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
            {photos.map((src, idx) => (
              <div
                key={idx}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setActiveSlotIndex(idx);
                  singleInputRef.current?.click();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setActiveSlotIndex(idx);
                    singleInputRef.current?.click();
                  }
                }}
                className={`relative overflow-hidden rounded-xl border aspect-[4/3] bg-[#0B0B0D] transition-all cursor-pointer ${
                  idx === activeSlotIndex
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
                      title={`Hapus Slot ${idx + 1}`}
                      className="absolute top-1.5 right-1.5 rounded-full bg-black/75 p-1.5 text-white hover:bg-black cursor-pointer"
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
                      Unggah
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>

          <input
            ref={singleInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              if (e.target.files?.length) processFiles(e.target.files, activeSlotIndex);
              e.target.value = "";
            }}
            className="hidden"
          />
        </div>

        <div className="flex flex-col gap-2.5 pt-2 border-t border-white/10">
          <button
            type="button"
            onClick={() => setStage("styling")}
            disabled={filledCount === 0 || isProcessing}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[#09090B] hover:bg-zinc-200 disabled:opacity-40 disabled:pointer-events-none transition-colors cursor-pointer"
          >
            <span>
              {allFilled ? "Lanjut ke Styling & Frame" : `Lanjut (${filledCount}/${photos.length} Foto)`}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setStage("setup")}
            className="w-full rounded-xl bg-transparent hover:bg-white/5 border border-white/10 px-4 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
          >
            Kembali ke Setup Layout
          </button>
        </div>
      </div>
    </div>
  );
}
