import { Suspense, lazy } from "react";

const PrintStage3D = lazy(() => import("./PrintStage3D"));

export function PrintStageLazy() {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-6xl mx-auto rounded-2xl bg-[#18181B] border border-white/10 min-h-[460px] flex flex-col items-center justify-center gap-3 p-8">
          <div className="h-8 w-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
            Memuat Mesin Cetak 3D...
          </p>
        </div>
      }
    >
      <PrintStage3D />
    </Suspense>
  );
}
