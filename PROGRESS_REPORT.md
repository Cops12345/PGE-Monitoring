# Project Information
**Name:** Dashboard Sistem Terintegrasi Pertamina PGE Lahendong
**Tagline:** One-Stop Cyber Security Audit, Media Monitoring, and Smart Operations Dashboard.
**Description:** Sebuah platform internal terintegrasi untuk Pertamina Geothermal Energy (PGE) Area Lahendong yang menggabungkan modul pelacakan keamanan IT (Cyber Security Audit Logs), analisis sentimen berita berbasis kecerdasan buatan (Media Monitoring AI dengan IndoBERT), dan manajemen jadwal operasional (Smart Calendar OCR).

**Goals:**
- Membangun aplikasi pemantauan real-time yang stabil dengan pemisahan tegas antara sirkuit backend data dan visual front-end.
- Menerapkan tampilan UI modern berstandar korporat menggunakan palet warna resmi Pertamina (Red, Blue, Green) dengan performa maksimal.
- Memastikan infrastruktur front-end menggunakan teknologi terbaru yang ringan, bersih, dan bebas dari konfigurasi file boilerplates yang rumit.

**Technology Stack:**
- **Backend:** Node.js, Express, MySQL (Sirkuit API Audit Lokal)
- **Frontend:** React, Vite, Tailwind CSS v4 (Terbaru), Vanilla CSS Variables, Lucide React Icons, React Router DOM, Recharts

---

# Current Development Status
**Current Phase:** Phase 6 — Full Frontend UI/UX Prototyping & Architecture Expansion
**Current Module:** Static Mockup Integration for Dashboard, Analytics, and Smart Calendar
**Progress Summary:** Melanjutkan dari integrasi Tailwind v4 dan koneksi API Audit Logs, sistem telah diperluas secara masif di sisi Front-End. Seluruh desain UI/UX dari Figma resmi PGE telah diimplementasikan dalam React. Penggunaan routing (`react-router-dom`) telah mengaktifkan navigasi multi-halaman. Visualisasi grafik interaktif (`recharts`) telah ditambahkan untuk metrik Media Monitoring, dan antarmuka Smart Calendar telah sukses dibangun.

---

# Completed Modules
| Module | Notes |
|---|---|
| **Phase 1 — Backend Foundation & Database** | Skema database MySQL lokal untuk `audit_logs` berhasil dikonfigurasi dan dikoneksikan via sirkuit `db.js`. |
| **Phase 2 — Express API Log System** | API endpoint `http://localhost:5000/api/audit/logs` selesai dibuat dan sukses memancarkan data aktivitas sistem. |
| **Phase 3 — Frontend Environment Fix** | Restrukturisasi dari `pge-backend` ke `pge-frontend`. Migrasi arsitektur Tailwind CSS v4 (`@tailwindcss/postcss`). |
| **Phase 4 — Dashboard Routing & Layouts** | Setup `react-router-dom` dengan struktur Layouting (`MainLayout`, `Sidebar`, `Header`). |
| **Phase 5 — Media Monitoring UI** | Pembuatan halaman *Analytics* dan *Sentiment Data* statis menggunakan `recharts` untuk visualisasi skor sentimen (Line Chart & Progress Bar). |
| **Phase 6 — Smart Calendar UI** | Pembuatan antarmuka manajemen jadwal operasional dengan *Calendar Grid*, *Legend Status*, *Conflict Alerts*, dan *Drag-and-Drop* OCR Form. |
| **Phase 7 — Corporate Authentication UI** | Halaman Login dan Create Account berstandar korporat selesai didesain (Static Frontend). |

---

# In Progress Modules
| Module | Notes |
|---|---|
| **Phase 8 — API Ecosystem Wiring** | Menghubungkan semua halaman UI statis yang baru dibuat dengan backend API aktual (Node.js/Express) untuk data dinamis. |

---

# Planned Modules
- **Media Monitoring AI (IndoBERT Integration):** Eksekusi aktual NLP sentimen analisis dari scraping berita eksternal ke dalam dashboard.
- **Smart Calendar Logic (OCR):** Implementasi algoritma ekstraksi jadwal rapat dari dokumen PDF/PNG yang di-drop ke sistem, beserta deteksi bentrok jadwal sebenarnya di backend.
- **Corporate Authentication Logic:** Penyelesaian JWT/Session untuk validasi Login khusus tim IT Security PGE.

---

# Architecture Decisions
| Decision | Detail |
|---|---|
| **Separation of Concerns (SoC)** | Pemisahan mutlak folder antara `pge-backend` (Node.js API) dan `pge-frontend` (Vite React). |
| **Tailwind v4 & Custom CSS Hybrid** | Menggunakan `@import "tailwindcss";` di `index.css` dikombinasikan dengan Custom CSS Root Variables (`--primary`, dll) untuk menjaga tingkat presisi UI dari desain Figma tanpa harus memaksa semua gaya ke dalam utility classes Tailwind. |
| **Pertamina Branding Palette** | Kustomisasi kode warna korporat di struktur CSS (`#E31E24` Red/Danger, `#005A9C` Primary Blue, `#10B981` Green/Positive). |
| **Component-Based Routing** | Menerapkan `<Outlet />` dari React Router DOM untuk efisiensi loading navigasi Sidebar PGE tanpa me-*refresh* seluruh halaman. |

---

# Infrastructure Status
| Component | Status |
|---|---|
| MySQL (Local Node) | Completed (Menyimpan data log aktivitas user) |
| Express.js Server | Completed (Aktif di port 5000) |
| Vite Development Server | Completed (Aktif di port 5173 dengan HMR lancar) |
| Tailwind v4 Compiler | Completed (Berjalan via postcss) |
| React Router & Recharts | Completed (Terinstal dan digunakan di pages) |

---

# Development History
| Date | Change |
|---|---|
| 2026-06-22 | Pembuatan sirkuit backend API Express dan database untuk pencatatan IT Audit Logs selesai dilakukan. |
| 2026-06-23 Pagi | Error `MODULE_NOT_FOUND` dan kegagalan `npx tailwindcss init` karena pembatasan Windows Terminal. |
| 2026-06-23 Siang | Penanganan masalah salah penempatan file komponen front-end di dalam struktur direktori `pge-backend`. |
| 2026-06-23 Malam | Resolusi penuh error dependency `lucide-react` dan migrasi sukses ke mesin Tailwind CSS v4. |
| **2026-06-23 Malam (AI Assistant)** | **Massive UI Mockup Integration**: Translasi seluruh desain Figma PGE (Auth, Dashboard Analytics, Sentiment Data, User Management) ke komponen React (`.jsx`) dan instalasi `react-router-dom` & `recharts`. |
| **2026-06-23 Malam (AI Assistant)** | **Smart Calendar Implementation**: Pengembangan visual komponen kalender operasional dengan detektor bentrok manual dan UI drag-and-drop OCR. Pengembalian posisi import Tailwind di dalam `index.css`. Proyek siap dilanjutkan ke fase penyambungan data Backend. |
