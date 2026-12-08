# TPhotobooth-Online — Complete Blueprint (PRD, Scope, Architecture, Frame Spec & Skills)

| Atribut Dokumen | Spesifikasi |
| :--- | :--- |
| **Nama Aplikasi** | TPhotobooth-Online |
| **Versi Dokumen** | v2.0 (Frozen MVP Specification) |
| **Kategori Produk** | Client-Side Digital Studio Photobooth Web App |
| **Target Platform** | Mobile-First Responsive Web (iOS Safari 16+, Android Chrome, Desktop) |
| **Arsitektur** | 100% Client-Side SPA (Zero-Backend, Zero-Upload Privacy) |
| **Tech Stack** | Vite, React 19, TypeScript, Tailwind CSS v4, Zustand, Lucide React, HTML5 Canvas 2D, Vanilla Three.js (Lazy) |
| **Infrastruktur & Hosting** | Vercel Static Edge Network |
| **Performance Budget** | Initial JS di bawah 95 KB (gzipped), FCP di bawah 0,8 detik, LCP di bawah 1,2 detik, CLS 0.00 |

---

## 1. Product Requirements Document (PRD)

### 1.1 Visi Produk & Diferensiasi UX
**TPhotobooth-Online** adalah aplikasi web *photobooth* bergaya studio modern yang dirancang tanpa iklan, tanpa *login*, tanpa *watermark*, dan tanpa *landing page* panjang penuh teks SEO.

| Dimensi | Pendekatan Kompetitor Umum | Pendekatan TPhotobooth-Online |
| :--- | :--- | :--- |
| **Entry Point** | Halaman promosi panjang dan daftar kategori musiman | **Direct-to-Studio:** Langsung masuk ruang pengambilan foto |
| **Estetika Visual** | Ramai, warna kontras berlebih, dekorasi bertumpuk | **Modern Dark Minimalist:** Ruang negatif luas, tipografi Poppins tegas |
| **Alur Kerja** | Multi-halaman dengan *pop-up* template berulang | **4-Stage Linear Flow** pada satu ruang kerja tanpa *reload* |
| **Privasi & Beban** | Memuat puluhan aset gambar berat dan skrip pelacak | **Zero-Backend:** 100% proses di browser; foto tidak pernah ke server |
| **Momen Hasil** | Langsung gambar statis datar | **Tactile 3D Print Reveal:** Animasi keluar dari celah printer via Three.js (*lazy*) |

### 1.2 Target Pengguna & Skenario Pakai
1. **Pengguna Kasual (Mobile-First):** Mengambil strip 4-cut atau Polaroid dari kamera depan HP maupun galeri untuk langsung dibagikan ke Instagram Story atau WhatsApp dalam waktu kurang dari 45 detik.
2. **Penyelenggara Acara (Wisuda, Pernikahan, Ulang Tahun, Komunitas):** Membuka aplikasi di laptop atau tablet berkamera sebagai stan *photobooth* instan dengan judul acara kustom di *footer* strip.

### 1.3 Alur Pengguna (4-Stage Linear Flow)
1. **Stage 1 — Setup Cepat:** User memilih 1 dari 4 *layout* (`4-Cut Strip`, `2x2 Grid`, `Duo 2-Cut`, `Single Polaroid`) dan memilih sumber foto (**Kamera Live** atau **Unggah Galeri**).
2. **Stage 2 — Capture / Framing:**
   * *Mode Kamera:* User mengatur *timer* (`0s`, `3s`, `5s`), mengaktifkan/mematikan *mirror*, berpindah kamera depan/belakang, memotret dengan *screen flash*, dan dapat melakukan *retake* pada slot spesifik tanpa menghapus foto di slot lain.
   * *Mode Unggah:* User memilih beberapa foto dari galeri lokal; sistem melakukan *downsampling* otomatis dan *aspect-cover crop* terpusat.
3. **Stage 3 — Styling & Procedural Frame:** Begitu berpindah ke tahap ini, seluruh `MediaStream` kamera dimatikan total. User memilih 1 dari 5 filter warna piksel, 1 dari 10 frame prosedural, mengetik judul kustom (maksimal 24 karakter), dan mengatur tampilan tanggal otomatis.
4. **Stage 4 — 3D Print Reveal & Export:** Menekan tombol **Cetak Strip** memicu pemuatan *chunk* Three.js secara dinamis, menampilkan animasi strip keluar dari celah printer dengan kelengkungan kertas dan kilau *glossy*, lalu menampilkan tombol **Download PNG HD**, **Native Share**, dan **Replay**.

### 1.4 Persyaratan Fungsional (Functional Requirements)

| ID | Modul | Spesifikasi Teknis | Acceptance Criteria | Prioritas |
| :--- | :--- | :--- | :--- | :--- |
| **FR-01** | **Layout Engine** | 4 layout inti: `strip-4` (1x4), `grid-2x2` (2x2), `duo-2` (1x2), `polaroid-1` (1x1 rasio 4:5). | Proporsi *viewfinder* dan hasil akhir konsisten tanpa memotong wajah secara ekstrem. | P0 |
| **FR-02** | **Smart Camera** | `getUserMedia` ideal 1280x960, *facingMode* switch, *horizontal mirror*, *countdown* (0s/3s/5s), *screen flash*. | Video stabil 30–60 fps; hasil foto kamera depan identik arah dengan pratinjau *mirror*. | P0 |
| **FR-03** | **Individual Retake** | Klik slot foto mana saja pada strip pratinjau untuk memotret ulang atau mengganti dari galeri. | Mengubah slot #2 tidak memengaruhi atau menghapus isi slot #1, #3, dan #4. | P0 |
| **FR-04** | **Local Upload** | Multi-file input (JPG, PNG, WebP) dengan *downsampling* otomatis sisi terpanjang maksimal 1440px. | Mengunggah 4 foto 12MP–48MP dari ponsel tidak memicu *memory crash* di iOS Safari. | P0 |
| **FR-05** | **Pixel Filter Engine** | 5 filter berbasis manipulasi piksel `ImageData` (*Clean, Noir B&W, Kodak Warm, Soft Matte, Cool Studio*). | Hasil warna filter di pratinjau dan file PNG unduhan 100% identik di Chrome maupun Safari iOS. | P0 |
| **FR-06** | **Procedural Frames** | 10 bingkai murni Canvas 2D tanpa aset PNG eksternal, otomatis beradaptasi ke 4 layout. | Garis, ornamen vektor, dan teks tajam di resolusi ekspor 820px–1200px. | P0 |
| **FR-07** | **Custom Typography** | Input teks judul kustom (maksimal 24 karakter) dengan *auto-fit font size* + tanggal otomatis `DD MMM YYYY`. | Font Poppins dimuat via `document.fonts.ready` sebelum render; teks tidak terpotong batas bingkai. | P0 |
| **FR-08** | **3D Print Anatomy** | Animasi cetak 3D berbasis Vanilla Three.js (*lazy-loaded*) dengan *clipping plane*, *vertex curl*, *clearcoat*, dan *tilt*. | Animasi berdurasi 2,35 detik stabil 60 fps; jatuh otomatis ke pratinjau 2D jika WebGL tidak aktif. | P0 |
| **FR-09** | **HD Export & Share** | Ekspor PNG resolusi penuh tanpa *watermark* + integrasi `navigator.share`. | Proses simpan selesai dalam waktu kurang dari 1 detik dengan nama `TPhotobooth-YYYYMMDD.png`. | P0 |

### 1.5 Persyaratan Non-Fungsional & KPI
* **Privasi Mutlak:** Tidak ada *endpoint* upload gambar, tidak ada penyimpanan *cloud*, dan tidak ada pelacak pihak ketiga berat.
* **Stabilitas Memori Mobile:** Pemakaian RAM browser tetap stabil pada perangkat Android RAM 4 GB dan iPhone Safari saat siklus *Capture -> Styling -> 3D Print -> Capture* diulang berkali-kali.
* **Target KPI:**
  * *Time-to-First-Snap:* di bawah 8 detik sejak halaman terbuka.
  * *Lighthouse Mobile Performance:* minimal 95.
  * *Mobile Safari Export Success Rate:* di atas 99%.

### 1.6 Sistem Desain UI & Hierarki Tipografi Poppins
* **Palet Warna Studio (Default Dark Mode):**
  * Latar utama: `#0B0B0D`
  * Permukaan kartu / kontrol: `#18181B` dengan garis tipis `rgba(255, 255, 255, 0.10)`
  * Teks utama: `#FAFAFA` | Teks sekunder: `#A1A1AA`
  * Tombol aksi primer: `#FFFFFF` dengan teks `#09090B`
  * Indikator status printer: `#F59E0B` (Printing) dan `#10B981` (Ready)
* **Aturan Hierarki Poppins (Wajib Diterapkan Ketat):**
  * **Display & Brand Title pada Strip:** Poppins `800`–`900`, `letter-spacing: -0.03em`, kapital untuk aksen editorial kuat.
  * **Label Kontrol UI:** Poppins `500`–`600`, ukuran `12px`–`14px`.
  * **Metadata, Nomor Frame, & Tanggal:** Poppins `500`–`700`, kapital dengan `letter-spacing: 0.16em`–`0.20em`.
  * *Catatan Desain:* Jangan membuat seluruh elemen teks menjadi tebal sekaligus agar ruang negatif tetap bernapas.
* **Ergonomi Tata Letak:**
  * *Mobile:* 70% area atas untuk kanvas/viewfinder langsung, 30% area bawah untuk kontrol ibu jari (*thumb-zone*).
  * *Desktop:* *Split-view* asimetris (60% pratinjau di kiri, 40% panel kontrol bersih di kanan).

---

## 2. Scope Definition & Roadmap

### 2.1 In-Scope (Wajib Selesai di MVP v1.0)
* Workspace *Single-Page Studio* responsif (mobile & desktop).
* Modul kamera live (*front/back*, *mirror*, *timer*, *flash*, *slot retake*) dan unggah galeri lokal (*auto-downsampling*).
* 4 layout strip + 5 filter piksel + 10 frame prosedural berbasis Canvas 2D.
* Modul animasi cetak 3D Vanilla Three.js terpisah (*code-split chunk*) dengan *fallback* 2D dan tombol *Replay*.
* Konfigurasi produksi Vercel (`vercel.json`, *manualChunks* Vite) dan verifikasi QA perangkat fisik.

### 2.2 Out-of-Scope (Dilarang Masuk MVP v1.0)

| Fitur yang Ditolak | Alasan Teknis & Produk |
| :--- | :--- |
| **Autentikasi, Login, & Database User** | Menambah friksi UX, melanggar prinsip *zero-backend privacy*, dan menambah beban infrastruktur. |
| **Pemrosesan Gambar di Server Vercel** | Membentur batas *payload* Serverless Function (4,5 MB) dan memboroskan *bandwidth*. |
| **Multiplayer WebRTC (Shoot Together)** | Membutuhkan *signaling/TURN server* dan kompleksitas sinkronisasi jaringan di luar validasi awal. |
| **Model 3D `.glb`/`.gltf`, R3F, & Drei** | Membengkakkan *bundle* di atas 220 KB (*gzipped*) dan memperlambat *first load*. |
| **Library Canvas Berat (`fabric.js`, `konva`, `html2canvas`)** | Menambah 150–400 KB JS dan sering menghasilkan teks buram pada ekspor resolusi tinggi. |
| **Puluhan Bingkai PNG & Stiker Drag-Drop** | Memakan 15–40 MB *bandwidth* dan merusak identitas modern minimalis. |
| **Programmatic SEO / Halaman Blog Musiman** | Bertentangan dengan konsep *Direct-to-Studio*. |

### 2.3 Roadmap Pasca-MVP
* **Fase 2 (v1.1 — Polish & Retensi):** PWA (*offline installable*), efek suara motor printer prosedural berbasis Web Audio API (tanpa file `.mp3`), dan kontrol *drag-to-pan / zoom* manual pada foto unggahan galeri.
* **Fase 3 (v1.2 — Event & Kiosk):** Dukungan unggah 1 file *custom PNG frame overlay* lokal oleh penyelenggara acara dan *Event Kiosk Mode* layar penuh.

### 2.4 Matriks Risiko & Mitigasi

| Risiko | Dampak | Mitigasi Wajib |
| :--- | :--- | :--- |
| **Bug `ctx.filter` pada Safari iOS** | Filter tampil di pratinjau tetapi hilang saat diunduh | Wajib gunakan manipulasi piksel `ImageData`, bukan `ctx.filter`. |
| **Out-of-Memory (OOM) di Browser Mobile** | Tab browser *crash* atau *reload* mendadak | Batasi dimensi foto masuk maksimal 1440px; matikan kamera sebelum *mount* Three.js. |
| **Font Fallback saat Ekspor Canvas** | Teks Poppins berubah menjadi Arial/Sans default | Panggil `await document.fonts.load(...)` dan `await document.fonts.ready` sebelum menggambar teks. |
| **WebGL Context Lost / Perangkat Lama** | Area cetak 3D menjadi kotak kosong | Sediakan deteksi dukungan WebGL dan *fallback* 2D otomatis serta `.dispose()` penuh saat *unmount*. |
| **Akses Kamera Diblokir di HP** | Layar hitam saat uji coba jaringan lokal | Seluruh pengujian HP fisik wajib memakai URL HTTPS (Vercel Preview Deployment). |

---

## 3. Arsitektur Teknis & Optimasi Vercel

### 3.1 Tech Stack Terkunci
* **Build Tool & Framework:** Vite + React 19 + TypeScript (tanpa *overhead* SSR untuk aplikasi 100% *client-side*).
* **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`).
* **State Management:** Zustand (ringan, mencegah *re-render* komponen `<video>` saat UI kontrol berubah).
* **Icons:** Lucide React (*tree-shaken* per ikon).
* **2D Graphics:** Native HTML5 Canvas API + `ImageData` Pixel Filter.
* **3D Animation:** Vanilla `three` (dimuat eksklusif via `React.lazy`).

### 3.2 Struktur Direktori Proyek
```text
tphotobooth-online/
├── docs/
│   └── TPHOTOBOOTH_COMPLETE_BLUEPRINT.md
├── index.html
├── package.json
├── vercel.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── index.css
    ├── App.tsx
    ├── types/
    │   └── booth.ts
    ├── store/
    │   └── useBoothStore.ts
    ├── lib/
    │   ├── filters.ts
    │   ├── frames.ts
    │   └── stripRenderer.ts
    └── components/
        ├── CameraStage.tsx
        ├── UploadStage.tsx
        ├── FramePicker.tsx
        ├── PrintStage3D.tsx
        └── PrintStageLazy.tsx
```

### 3.3 Konfigurasi Inti Proyek & Vercel

**`vite.config.ts`**
```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "zustand"],
          "vendor-three": ["three"],
        },
      },
    },
  },
});
```

**`vercel.json`**
```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/assets/(.*)",
      "headers": [
        { "key": "Cache-Control", "value": "public, max-age=31536000, immutable" }
      ]
    }
  ]
}
```

**`src/index.css`**
```css
@import "tailwindcss";

@theme {
  --font-sans: "Poppins", ui-sans-serif, system-ui, sans-serif;
}

@layer base {
  html {
    font-family: var(--font-sans);
  }
}
```

### 3.4 Pipeline Memori & Isolasi GPU
1. **Tahap Capture:** Kamera berjalan via `getUserMedia`. Setiap jepretan langsung diskalakan ke sisi terpanjang maksimal `1440px` dalam format JPEG kualitas `0.92` sebelum disimpan di Zustand.
2. **Transisi Capture ke Styling:** Komponen `CameraStage` di-*unmount* dan seluruh *track* `MediaStream` dimatikan dengan `track.stop()`.
3. **Tahap Styling:** `renderPhotoStrip()` menggambar latar frame, foto ter-crop dengan filter piksel `ImageData`, dan *foreground* tipografi Poppins ke satu elemen `<canvas>` beresolusi penuh (`820px–1200px`).
4. **Tahap Print 3D:** Elemen `<canvas>` hasil render dilempar langsung ke `THREE.CanvasTexture(stripCanvas)` tanpa konversi Base64 tambahan. Saat user keluar dari layar cetak 3D, seluruh `Geometry`, `Material`, `Texture`, dan `WebGLRenderer` wajib menjalankan `.dispose()`.

---

## 4. Spesifikasi Asset Frame Prosedural & Filter Piksel

### 4.1 Keputusan Arsitektur Asset (Codingan vs PNG)
MVP v1.0 wajib menggunakan **100% Procedural Code Frame Engine** (`src/lib/frames.ts`) tanpa aset PNG eksternal:
* **Ukuran:** 0 KB aset gambar (hanya sekitar 3–5 KB JS *gzipped* untuk 10 frame).
* **Adaptif Multi-Layout:** 1 definisi frame otomatis beradaptasi ke `strip-4`, `grid-2x2`, `duo-2`, dan `polaroid-1` tanpa perlu membuat 40 file PNG terpisah.
* **Tipografi Dinamis:** Judul kustom user dan stempel tanggal otomatis selalu tajam menggunakan font Poppins dengan fungsi *auto-fit font size* agar tidak pernah keluar batas bingkai.

### 4.2 Katalog 10 Procedural Frame Assets

| ID Frame | Nama Tampil | Kategori | Swatch Preview | Radius Slot | Elemen Prosedural Khusus |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `studio-obsidian` | Studio Obsidian | `minimal` | `#111113` | `6px` | Latar matte gelap, *hairline border* `rgba(255,255,255,0.09)`, judul Poppins 900 terpusat |
| `alabaster-minimal` | Alabaster Pure | `minimal` | `#F7F6F2` | `4px` | Latar putih hangat galeri, garis pemisah 2px `#18181B`, judul kiri + tanggal kanan |
| `film-35mm` | Analog 35mm | `analog` | `#0A0A0B` | `4px` | Tambahan sisi `48px`, lubang sproket presisi dua sisi, kode `01A–04A` amber, cap `ISO 400` |
| `editorial-poster` | Editorial Cover | `editorial` | `#EFECE6` | `0px` | Tambahan *header* atas `120px`, judul Poppins 900 besar 56px, garis tebal 4px, label `EDITION 01` |
| `brutalist-butter` | Brutalist Ink | `editorial` | `#F4EBD0` | `0px` | Bingkai luar 10px, *border* slot 5px, *badge* nomor solid `01–04` per slot, bar footer hitam solid |
| `pastel-aura` | Pastel Aura | `minimal` | `#FCE7F3 -> #E0E7FF -> #ECFDF5` | `24px` | Gradasi linear 3 titik lembut, sudut foto membulat besar, tipografi `#1E293B` |
| `wedding-ivory` | Wedding Ivory | `event` | `#FBF9F4` | `2px` | Bingkai ganda *champagne gold* `#C5A880`, ornamen bintang 4-ujung vektor di atas, label `CELEBRATING LOVE` |
| `graduation-bold` | Graduation Bold | `event` | `#141418` | `4px` | Pita emas `#D4AF37` 10px di tepi atas dan bawah, *header* otomatis `CLASS OF YYYY`, footer `GRADUATION ARCHIVE` |
| `y2k-chrome` | Chrome Y2K | `editorial` | `#F4F4F5 -> #D4D4D8 -> #A1A1AA` | `18px` | Gradasi perak metalik 4 titik, *stroke* putih glossy pada tiap slot, dua ornamen *4-point sparkle* vektor di kiri-kanan judul |
| `architect-grid` | Architect Grid | `minimal` | `#F4F4F5` | `0px` | Pola kertas milimeter `28px`, tanda presisi siku (*corner ticks*) di tiap sudut slot, label `FIG. 01 — DIGITAL CONTACT SHEET` |

### 4.3 Spesifikasi Kontrak Data (`src/types/booth.ts`)
```ts
export type LayoutId = "strip-4" | "grid-2x2" | "duo-2" | "polaroid-1";

export type FilterId = "original" | "noir" | "warm-film" | "soft-matte" | "cool-studio";

export type FrameId =
  | "studio-obsidian"
  | "alabaster-minimal"
  | "film-35mm"
  | "editorial-poster"
  | "brutalist-butter"
  | "pastel-aura"
  | "wedding-ivory"
  | "graduation-bold"
  | "y2k-chrome"
  | "architect-grid";

export interface FrameGeometry {
  width: number;
  height: number;
  padX: number;
  padTop: number;
  padBottom: number;
  gap: number;
  slotRects: { x: number; y: number; w: number; h: number }[];
}

export interface StripRenderOptions {
  photos: (string | null)[];
  layout: LayoutId;
  frameId: FrameId;
  filterId: FilterId;
  titleText: string;
  showDate: boolean;
}
```

### 4.4 Spesifikasi 4 Layout Geometri & 5 Filter Piksel

**Geometri Layout Dasar (`computeGeometry`):**
* `strip-4`: Lebar `820px`, 1 kolom x 4 baris, rasio slot `4:3`, jarak antar slot `28px`.
* `grid-2x2`: Lebar `1200px`, 2 kolom x 2 baris, rasio slot `1:1`, jarak antar slot `28px`.
* `duo-2`: Lebar `820px`, 1 kolom x 2 baris, rasio slot `4:3`, jarak antar slot `28px`.
* `polaroid-1`: Lebar `960px`, 1 kolom x 1 baris, rasio slot `4:5`.

**Preset Filter Piksel (`ImageData` — identik dengan CSS live preview):**
1. `original` (**Clean**): Tanpa manipulasi piksel.
2. `noir` (**Noir B&W**): Konversi luminansi `0.299R + 0.587G + 0.114B` dengan penguatan kontras `1.24`.
3. `warm-film` (**Kodak Warm**): Pergeseran kanal merah/hijau hangat dengan sedikit pengurangan biru.
4. `soft-matte` (**Soft Matte**): Desaturasi halus 12%, kontras lembut `0.92`, pengangkatan bayangan (`+18`).
5. `cool-studio` (**Cool Studio**): Kontras bersih `1.08` dengan penguatan kanal biru dingin.

---

## 5. Anatomi Animasi Cetak 3D (Vanilla Three.js)

### 5.1 Pemetaan Anatomi Fisik Printer ke Objek Three.js

| Bagian Fisik | Objek Three.js | Peran & Optimasi |
| :--- | :--- | :--- |
| **Housing & Bevel Printer** | `BoxGeometry` + `MeshStandardMaterial` metalik gelap | 0 KB model `.glb`; menyatu dengan *dark mode* studio. |
| **Celah Keluar Kertas (Slit)** | `BoxGeometry` hitam pekat `#050507` di sisi depan | Memberi kedalaman visual sumber munculnya kertas. |
| **LED Status Indikator** | `BoxGeometry` kecil + `MeshBasicMaterial` | Berubah warna dari amber `#F59E0B` (mencetak) ke hijau `#10B981` (selesai). |
| **Batas Potong Bibir Slot** | `THREE.Plane(0, -1, 0, slotY)` + `localClippingEnabled` | Memotong render kertas di atas celah secara presisi sehingga kertas benar-benar keluar dari dalam slot. |
| **Kertas Foto Strip** | `PlaneGeometry(w, h, 24, 48)` + `CanvasTexture` | 48 segmen vertikal memungkinkan lengkungan fisik halus memakai `<canvas>` hasil render langsung. |
| **Permukaan Glossy Foto** | `MeshPhysicalMaterial` (`clearcoat: 0.65`, `roughness: 0.28`) | Memantulkan cahaya *keyLight* dan *rimLight* saat kertas bergerak atau dimiringkan. |

### 5.2 Fisika Gerak & Optimasi Render
* **Durasi Cetak:** `2350 ms` dengan kurva *ease-out* (`1 - (1 - t)^2.4`) ditambah modulasi sinusoidal ringan (*stepper pulse*) meniru dorongan *roller* motor printer termal dan getaran mikro pada *housing*.
* **Vertex Curl:** Setiap *vertex* di bawah `slotY` melengkung pada sumbu Z secara proporsional terhadap jarak keluarnya, dengan sedikit lengkungan tepi (*edge camber*).
* **Normals Freeze:** Pembaruan `posAttr.needsUpdate` dan `computeVertexNormals()` **wajib berhenti** begitu animasi mencapai `t = 1` agar CPU/GPU tetap dingin.
* **Interactive Tilt:** Setelah cetak selesai, pergerakan kursor atau sentuhan jari memiringkan strip dengan *damping* halus (`0.08`) agar pantulan *clearcoat* menyapu permukaan foto.
* **Isolasi & Cleanup:** Komponen dimuat eksklusif lewat `React.lazy` di dalam `PrintStageLazy.tsx`, dibatasi pada `Math.min(window.devicePixelRatio, 2)`, memiliki *fallback* 2D otomatis bila WebGL tidak didukung, dan menjalankan `.dispose()` pada seluruh objek GPU saat *unmount*.

---

## 6. Skill Specification & Engineering Rules

### 6.1 Matriks Kompetensi Teknis

| Domain | Teknologi / API Inti | Tingkat | Output Kunci |
| :--- | :--- | :--- | :--- |
| **Frontend Architecture** | Vite, React 19, TypeScript, Zustand, Code Splitting | Menengah–Lanjut | SPA cepat, state bersih, *chunk* 3JS terpisah |
| **Browser Media API** | `getUserMedia`, `MediaStream`, `FileReader` | Menengah | Kamera stabil lintas OS, *mirror* akurat, nol kebocoran memori |
| **2D Graphics & Imaging** | HTML5 Canvas API, `ImageData`, `FontFaceSet` | Menengah–Lanjut | 10 frame prosedural tajam, filter piksel identik lintas browser |
| **3D WebGL / Three.js** | Vanilla `three`, `BufferAttribute`, Clipping Plane, `MeshPhysicalMaterial` | Menengah–Lanjut | Animasi cetak 60 fps dengan *vertex curl*, *fallback* 2D, dan `.dispose()` |
| **UI/UX & Typography** | Tailwind CSS v4, Poppins Hierarchy, Mobile Ergonomics | Menengah | Antarmuka gelap minimalis, kontrol *thumb-zone* rapi |
| **Deployment & Mobile QA** | Vercel Edge, Rollup Chunks, Lighthouse, Safari Remote Debug | Menengah | Deploy instan, Lighthouse minimal 95, tervalidasi di HP fisik |

### 6.2 Lima Blueprint Skill Modular

#### Skill 01 — Minimalist Studio UI & Poppins Typography
* **Wajib:** Pertahankan latar gelap `#0B0B0D`, kontras bobot Poppins (800–900 hanya untuk judul/brand; 400–600 berjarak untuk label/tanggal), dan pemisahan area pratinjau-kontrol di mobile tanpa *horizontal scroll* pada lebar 360px–1440px.
* **Dilarang:** Menggunakan bayangan tebal, gradien mencolok pada tombol aksi utama, atau membuat seluruh teks menjadi *bold*.

#### Skill 02 — Memory-Safe Camera & Upload Pipeline
* **Wajib:** Gunakan `autoPlay playsInline muted` pada `<video>`. Skalakan seluruh foto masuk (kamera maupun galeri) ke sisi terpanjang maksimal `1440px`. Hentikan seluruh *track* `MediaStream` pada *cleanup* dan sebelum masuk tahap *Styling/Print*.
* **Dilarang:** Menyimpan foto mentah 12MP–48MP ke state React atau menjalankan kamera bersamaan dengan konteks WebGL.

#### Skill 03 — Procedural Canvas Frame & Pixel Filter Engine
* **Wajib:** Pusatkan seluruh perhitungan koordinat pada `computeGeometry`, terapkan *aspect-cover crop* sebelum manipulasi `ImageData`, jalankan `fitTitleFontSize` untuk semua frame, dan tunggu `document.fonts.ready` sebelum `fillText`.
* **Dilarang:** Menggunakan `ctx.filter`, `html2canvas`, `fabric.js`, atau `konva`.

#### Skill 04 — Three.js 3D Printer Anatomy (Zero-Bloat WebGL)
* **Wajib:** Muat `PrintStage3D` hanya via `React.lazy`. Aktifkan `localClippingEnabled`, batasi `pixelRatio` maksimal 2, hentikan `computeVertexNormals()` pasca-animasi, sediakan *fallback* 2D, dan panggil `.dispose()` untuk seluruh objek GPU saat *unmount*.
* **Dilarang:** Mengimpor `three` secara statis di entry utama, memakai `@react-three/fiber`/`drei`, atau memuat file `.glb`.

#### Skill 05 — Vercel Edge Build & Mobile Device QA
* **Wajib:** Pisahkan `vendor-three` di `vite.config.ts`, verifikasi *main bundle* di bawah 95 KB (*gzipped*), pasang `vercel.json`, dan uji langsung di perangkat iPhone Safari serta Android Chrome melalui HTTPS Vercel Preview.
* **Dilarang:** Menganggap simulasi DevTools Desktop cukup untuk meluluskan fitur kamera, filter, dan WebGL mobile.

---

## 7. Rencana Eksekusi & Checklist QA Perangkat Fisik

### 7.1 Milestone Pengerjaan (4-Day Focused Sprint)
1. **Hari 1 — Core Vertical Slice:** Inisialisasi Vite + React + Tailwind v4, pasang Zustand store, `CameraStage.tsx`, dan 1 frame dasar hingga bisa diunduh. *Deploy* ke Vercel Preview untuk uji HTTPS pertama di HP.
2. **Hari 2 — Graphics Engine Lengkap:** Integrasikan 5 filter piksel (`filters.ts`), 10 frame prosedural (`frames.ts`), `stripRenderer.ts` dengan Font Guard, dan `UploadStage.tsx` dengan *auto-downsampling*.
3. **Hari 3 — 3D Print Stage & Polish UI:** Sambungkan `PrintStageLazy.tsx` + `PrintStage3D.tsx`, verifikasi pemutusan kamera sebelum WebGL aktif, rapikan responsivitas *thumb-zone* mobile, dan audit output `vite build`.
4. **Hari 4 — Real-Device QA & Release:** Jalankan seluruh *checklist* QA di bawah pada HP iOS dan Android fisik, perbaiki *edge case*, lalu promosikan ke domain produksi Vercel.

### 7.2 Checklist QA Perangkat Fisik (Definition of Done)
* [ ] URL HTTPS Vercel Preview terbuka di bawah 1,2 detik di jaringan seluler 4G dengan skor Lighthouse Mobile minimal 95.
* [ ] Izin kamera berjalan normal di Safari iOS dan Chrome Android; video tidak memaksa masuk mode *fullscreen*.
* [ ] Kamera depan menghasilkan foto *mirror* identik dengan pratinjau; kamera belakang tidak ter-mirror.
* [ ] Mengunggah 4 foto kamera HP resolusi penuh dari galeri berjalan mulus tanpa *tab reload* atau *OOM crash*.
* [ ] Seluruh 5 filter tampil identik antara layar pratinjau dan file PNG hasil unduhan di Safari iOS dan Chrome Android.
* [ ] Seluruh 10 frame prosedural merender font Poppins tanpa fallback pada pemakaian pertama (*hard reload*), dan judul 24 karakter otomatis mengecil rapi tanpa terpotong.
* [ ] Indikator kamera aktif di sistem operasi HP mati total segera setelah berpindah ke tahap Styling dan Cetak 3D.
* [ ] Animasi cetak 3D berjalan stabil, tombol Replay berfungsi, dan siklus *Capture -> Print 3D -> Kembali ke Capture* diulang 5 kali berturut-turut tanpa penurunan performa.
* [ ] Output `npm run build` membuktikan `vendor-three` terpisah dari *main bundle* dan ukuran *initial JS* tetap di bawah 95 KB (*gzipped*).