import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { ArrowLeft, Download, RotateCcw, Share2 } from "lucide-react";
import { renderPhotoStrip } from "../lib/stripRenderer";
import { useBoothStore } from "../store/useBoothStore";

function hasWebGLSupport(): boolean {
  try {
    const testCanvas = document.createElement("canvas");
    return !!(testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function getExportFilename(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `TPhotobooth-${yyyy}${mm}${dd}.png`;
}

export default function PrintStage3D() {
  const layout = useBoothStore((s) => s.layout);
  const photos = useBoothStore((s) => s.photos);
  const photoTransforms = useBoothStore((s) => s.photoTransforms);
  const slotCaptions = useBoothStore((s) => s.slotCaptions);
  const filterId = useBoothStore((s) => s.filterId);
  const frameId = useBoothStore((s) => s.frameId);
  const customTheme = useBoothStore((s) => s.customTheme);
  const titleText = useBoothStore((s) => s.titleText);
  const showDate = useBoothStore((s) => s.showDate);

  const setStage = useBoothStore((s) => s.setStage);
  const resetSession = useBoothStore((s) => s.resetSession);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const stripCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const replayTriggerRef = useRef<(() => void) | null>(null);

  const [printStatus, setPrintStatus] = useState<"printing" | "ready">("printing");
  const [webglSupported, setWebglSupported] = useState<boolean>(() => hasWebGLSupport());
  const [fallbackDataUrl, setFallbackDataUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [canShareFiles, setCanShareFiles] = useState(false);

  useEffect(() => {
    setCanShareFiles(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  useEffect(() => {
    let cancelled = false;
    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;
    let scene: THREE.Scene | null = null;
    let texture: THREE.CanvasTexture | null = null;

    const disposables: { dispose: () => void }[] = [];

    async function initScene() {
      const stripCanvas = document.createElement("canvas");
      stripCanvasRef.current = stripCanvas;

      await renderPhotoStrip(stripCanvas, {
        photos,
        layout,
        frameId,
        filterId,
        titleText,
        showDate,
        customTheme,
        photoTransforms,
        slotCaptions,
      });

      if (cancelled) return;

      if (!hasWebGLSupport() || !containerRef.current) {
        setWebglSupported(false);
        setFallbackDataUrl(stripCanvas.toDataURL("image/png"));
        setPrintStatus("ready");
        return;
      }

      const container = containerRef.current;
      const width = container.clientWidth || 600;
      const height = container.clientHeight || 520;

      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      } catch {
        setWebglSupported(false);
        setFallbackDataUrl(stripCanvas.toDataURL("image/png"));
        setPrintStatus("ready");
        return;
      }

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.localClippingEnabled = true;
      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(0, 0.25, 6.4);

      // Studio Lighting for Clearcoat Sheen
      const ambient = new THREE.AmbientLight(0xffffff, 0.9);
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
      keyLight.position.set(2.5, 4, 5);
      const rimLight = new THREE.DirectionalLight(0xd4d4d8, 0.9);
      rimLight.position.set(-3, 2, -2);
      scene.add(ambient, keyLight, rimLight);

      // Printer Housing & Slit Anatomy
      const printerGroup = new THREE.Group();
      const slotY = 1.45;
      printerGroup.position.set(0, slotY + 0.34, 0);

      const housingGeo = new THREE.BoxGeometry(3.6, 0.72, 1.25);
      const housingMat = new THREE.MeshStandardMaterial({
        color: 0x18181b,
        metalness: 0.55,
        roughness: 0.38,
      });
      const housingMesh = new THREE.Mesh(housingGeo, housingMat);
      disposables.push(housingGeo, housingMat);

      const bevelGeo = new THREE.BoxGeometry(3.66, 0.12, 1.3);
      const bevelMat = new THREE.MeshStandardMaterial({
        color: 0x27272a,
        metalness: 0.65,
        roughness: 0.32,
      });
      const bevelMesh = new THREE.Mesh(bevelGeo, bevelMat);
      bevelMesh.position.set(0, -0.32, 0);
      disposables.push(bevelGeo, bevelMat);

      const slitGeo = new THREE.BoxGeometry(2.85, 0.06, 0.14);
      const slitMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
      const slitMesh = new THREE.Mesh(slitGeo, slitMat);
      slitMesh.position.set(0, -0.35, 0.58);
      disposables.push(slitGeo, slitMat);

      const ledGeo = new THREE.BoxGeometry(0.14, 0.045, 0.05);
      const ledMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b }); // Amber printing
      const ledMesh = new THREE.Mesh(ledGeo, ledMat);
      ledMesh.position.set(1.38, 0.14, 0.63);
      disposables.push(ledGeo, ledMat);

      printerGroup.add(housingMesh, bevelMesh, slitMesh, ledMesh);
      scene.add(printerGroup);

      // Paper Geometry (24x48 segments for smooth vertex curl)
      const aspect = stripCanvas.width / stripCanvas.height;
      const paperH = 3.15;
      const paperW = Math.min(2.35, paperH * aspect);
      const adjustedH = paperW / aspect;

      const paperGeo = new THREE.PlaneGeometry(paperW, adjustedH, 24, 48);
      const basePositions = Float32Array.from(paperGeo.attributes.position.array);
      disposables.push(paperGeo);

      texture = new THREE.CanvasTexture(stripCanvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      disposables.push(texture);

      const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), slotY);

      const paperMat = new THREE.MeshPhysicalMaterial({
        map: texture,
        clearcoat: 0.65,
        clearcoatRoughness: 0.22,
        roughness: 0.28,
        metalness: 0.02,
        side: THREE.DoubleSide,
        clippingPlanes: [clipPlane],
      });
      disposables.push(paperMat);

      const paperMesh = new THREE.Mesh(paperGeo, paperMat);
      scene.add(paperMesh);

      // Animation State
      const PRINT_DURATION = 2350;
      let startTime = performance.now();
      let normalsFrozen = false;
      let targetTiltX = 0;
      let targetTiltY = 0;
      let currentTiltX = 0;
      let currentTiltY = 0;

      const startY = slotY + adjustedH / 2 + 0.08;
      const endY = slotY - adjustedH / 2 - 0.14;

      const updatePaperCurl = (progress: number) => {
        const pos = paperGeo.attributes.position as THREE.BufferAttribute;
        const arr = pos.array as Float32Array;
        const meshY = paperMesh.position.y;

        for (let i = 0; i < pos.count; i++) {
          const bx = basePositions[i * 3];
          const by = basePositions[i * 3 + 1];
          const worldY = meshY + by;
          const distBelowSlot = Math.max(0, slotY - worldY);

          // Gentle physical curl + subtle edge camber
          const curlZ =
            Math.pow(distBelowSlot * 0.36, 1.8) * 0.42 +
            Math.abs(bx) * 0.03 * Math.min(1, distBelowSlot);

          arr[i * 3] = bx;
          arr[i * 3 + 1] = by;
          arr[i * 3 + 2] = curlZ * Math.min(1, progress * 1.15);
        }

        pos.needsUpdate = true;
        paperGeo.computeVertexNormals();
      };

      const resetAnimation = () => {
        startTime = performance.now();
        normalsFrozen = false;
        ledMat.color.setHex(0xf59e0b);
        setPrintStatus("printing");
        paperMesh.rotation.set(0, 0, 0);
        currentTiltX = 0;
        currentTiltY = 0;
      };

      replayTriggerRef.current = resetAnimation;

      const handlePointerMove = (e: PointerEvent) => {
        if (!normalsFrozen) return;
        const rect = renderer?.domElement.getBoundingClientRect();
        if (!rect) return;
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        targetTiltY = nx * 0.28;
        targetTiltX = ny * 0.18;
      };

      const handlePointerLeave = () => {
        targetTiltX = 0;
        targetTiltY = 0;
      };

      const handleResize = () => {
        if (!containerRef.current || !renderer) return;
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        if (!w || !h) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      const domEl = renderer.domElement;
      domEl.addEventListener("pointermove", handlePointerMove);
      domEl.addEventListener("pointerleave", handlePointerLeave);
      window.addEventListener("resize", handleResize);

      const animate = (now: number) => {
        if (cancelled || !renderer || !scene) return;
        rafId = requestAnimationFrame(animate);

        const elapsed = now - startTime;
        const rawT = Math.min(1, elapsed / PRINT_DURATION);

        if (rawT < 1) {
          const eased = 1 - Math.pow(1 - rawT, 2.4);
          const stepperPulse = Math.sin(rawT * Math.PI * 24) * 0.004 * (1 - rawT);
          paperMesh.position.y = startY + (endY - startY) * eased + stepperPulse;
          printerGroup.position.x = Math.sin(rawT * Math.PI * 36) * 0.004;
          updatePaperCurl(eased);
        } else {
          if (!normalsFrozen) {
            paperMesh.position.y = endY;
            printerGroup.position.x = 0;
            updatePaperCurl(1);
            normalsFrozen = true;
            ledMat.color.setHex(0x10b981); // Emerald ready
            setPrintStatus("ready");
          }

          // Smooth interactive tilt with 0.08 damping
          currentTiltX += (targetTiltX - currentTiltX) * 0.08;
          currentTiltY += (targetTiltY - currentTiltY) * 0.08;
          paperMesh.rotation.x = currentTiltX;
          paperMesh.rotation.y = currentTiltY;
        }

        renderer.render(scene, camera);
      };

      rafId = requestAnimationFrame(animate);

      return () => {
        domEl.removeEventListener("pointermove", handlePointerMove);
        domEl.removeEventListener("pointerleave", handlePointerLeave);
        window.removeEventListener("resize", handleResize);
      };
    }

    let detachListeners: (() => void) | undefined;
    initScene().then((cleanup) => {
      detachListeners = cleanup;
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      detachListeners?.();
      disposables.forEach((d) => d.dispose());
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      stripCanvasRef.current = null;
    };
  }, [photos, layout, frameId, filterId, titleText, showDate, customTheme, photoTransforms, slotCaptions]);

  const handleDownload = useCallback(async () => {
    const canvas = stripCanvasRef.current;
    if (!canvas) return;
    setIsExporting(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = getExportFilename();
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } finally {
      setIsExporting(false);
    }
  }, []);

  const handleNativeShare = useCallback(async () => {
    const canvas = stripCanvasRef.current;
    if (!canvas || !navigator.share) return;
    setIsExporting(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (!blob) return;
      const file = new File([blob], getExportFilename(), { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "TPhotobooth-Online",
        });
      } else {
        await handleDownload();
      }
    } catch {
      // User cancelled share sheet
    } finally {
      setIsExporting(false);
    }
  }, [handleDownload]);

  return (
    <div className="flex flex-col lg:grid lg:grid-cols-12 gap-5 lg:gap-8 w-full max-w-6xl mx-auto">
      {/* 3D Printer Viewport or 2D Fallback */}
      <div className="lg:col-span-7 relative rounded-2xl bg-[#111114] border border-white/10 overflow-hidden min-h-[420px] sm:min-h-[520px] lg:min-h-[600px] flex items-center justify-center">
        {/* Status Pill */}
        <div className="absolute top-3 left-3 z-20 inline-flex items-center gap-2 rounded-full bg-[#0B0B0D]/85 backdrop-blur-md border border-white/10 px-3 py-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              printStatus === "printing" ? "bg-[#F59E0B] animate-pulse" : "bg-[#10B981]"
            }`}
          />
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#FAFAFA]">
            {printStatus === "printing" ? "Mencetak..." : "Siap Disimpan"}
          </span>
        </div>

        {webglSupported && (
          <button
            type="button"
            onClick={() => replayTriggerRef.current?.()}
            className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#0B0B0D]/85 hover:bg-white/15 backdrop-blur-md border border-white/10 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#FAFAFA] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Replay</span>
          </button>
        )}

        {webglSupported ? (
          <div ref={containerRef} className="w-full h-[420px] sm:h-[520px] lg:h-[600px] cursor-grab active:cursor-grabbing" />
        ) : (
          <div className="p-6 flex items-center justify-center">
            {fallbackDataUrl && (
              <img
                src={fallbackDataUrl}
                alt="Hasil Strip Foto"
                className="max-h-[500px] w-auto rounded-sm shadow-2xl"
              />
            )}
          </div>
        )}

        {webglSupported && printStatus === "ready" && (
          <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 text-[11px] font-medium tracking-[0.14em] uppercase text-[#A1A1AA]/80">
            Geser kursor / sentuh untuk melihat kilau glossy
          </p>
        )}
      </div>

      {/* Export & Navigation Panel */}
      <div className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-2xl bg-[#18181B] border border-white/10 p-5 sm:p-6">
        <div className="flex flex-col gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A1A1AA]">
            Stage 04 — Studio Print
          </p>
          <h2 className="text-2xl font-black tracking-tight text-[#FAFAFA]">
            STRIP SIAP DIUNDUH
          </h2>
          <p className="text-sm text-[#A1A1AA] leading-relaxed">
            Diproses 100% di browser Anda tanpa watermark dan tanpa unggahan ke server.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={handleDownload}
            disabled={isExporting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-[#09090B] hover:bg-zinc-200 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>Download PNG HD</span>
          </button>

          {canShareFiles && (
            <button
              type="button"
              onClick={handleNativeShare}
              disabled={isExporting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-5 py-3 text-sm font-medium text-[#FAFAFA] disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Share2 className="h-4 w-4" />
              <span>Bagikan Langsung</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={() => setStage("styling")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-transparent hover:bg-white/5 border border-white/10 px-4 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Edit Frame</span>
            </button>

            <button
              type="button"
              onClick={resetSession}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-transparent hover:bg-white/5 border border-white/10 px-4 py-2.5 text-xs font-medium text-[#A1A1AA] hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Sesi Baru</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
