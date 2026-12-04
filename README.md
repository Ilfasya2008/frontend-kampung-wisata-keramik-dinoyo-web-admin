# Dinoyo Craft — Frontend Web Admin (Next.js 16)

Antarmuka panel admin **Kampung Wisata Keramik Dinoyo**, Kota Malang, dibangun menggunakan **Next.js 16 (App Router)**, **React 19**, **TypeScript**, dan **Tailwind CSS 4**. Terhubung ke REST API **Express.js 5 + MySQL** serta terintegrasi dengan **Aplikasi Mobile Flutter** dan **AI Kurator Keramik**.

- **Web Admin Produksi:** <https://keramikdinoyoweb.my.id>
- **API Produksi:** <https://api.keramikdinoyoweb.my.id/api>
- **Repositori Terkait:**
  - Backend REST API: <https://github.com/Ilfasya2008/backend-kampung-wisata-keramik-dinoyo-web-admin>
  - Aplikasi Mobile (Flutter): <https://github.com/Ilfasya2008/Kampung-Wisata-Keramik-Dinoyo-Mobile>

---

## Identitas Kelompok

- **Mata Kuliah:** Pemrograman Mobile (VTS50032) & Pengembangan Sistem Terintegrasi — UAS Semester Gasal 2025/2026
- **Program Studi / Kelas:** Teknologi Informasi — **T3F**, Fakultas Vokasi, Universitas Brawijaya
- **Kelompok:** 6

| Nama Anggota | NIM | Peran & Kontribusi |
| --- | --- | --- |
| **Mohammed Almeerzia Ilfasya** | `253140707111076` | Pengembangan sistem full-stack (Web Admin, REST API, Database MySQL, Integrasi AI, Mobile Flutter, & Deployment) |
| **Raymond Elroy Berutu** | `253140707111086` | Anggota Kelompok |
| **Muhammad Rafie Rahadian** | `253140707111073` | Anggota Kelompok |

---

## Fitur Utama

- **Autentikasi & Registrasi Pengrajin (`/login`, `/daftar`, `/lupa-sandi`, `/reset-sandi`):** Validasi input, proteksi rute (`src/proxy.ts`), Data Access Layer (`src/lib/dal.ts`), dan pemulihan kata sandi via email (Resend).
- **Dashboard Admin (`/dashboard`):** Ringkasan KPI, verifikasi/tolak antrean pengajuan toko dengan hitung mundur 72 jam, grafik trafik klik WhatsApp (termasuk klik dari Aplikasi Mobile), aktivitas terbaru, dan pintasan CRUD.
- **Kelola Toko & Pengrajin (`/toko`, `/toko/tambah`, `/toko/[slug]`, `/toko/[slug]/edit`):** Pencarian, filter lokasi lorong/kategori/status, peta sebaran & pemilih koordinat interaktif (Leaflet + OpenStreetMap), unggah foto sampul, stempel, dan galeri ke Vercel Blob, serta ekspor CSV.
- **Kelola Produk & Katalog (`/produk`, `/produk/tambah`):** Filter toko/kategori, tampilan tabel dan grid, modal edit produk, statistik katalog, dan sinkronisasi visibilitas publik untuk Aplikasi Mobile.
- **Kelola Akun Pengrajin (`/akun`):** Filter peran/status/lorong, aktivasi atau penangguhan akun pengrajin, dan log aktivitas.
- **Laporan Kunjungan & Toko (`/laporan`, `/laporan-toko`, `/beranda`, `/profil`):** Visualisasi tren kunjungan, sebaran lorong dan kategori, ekspor CSV/PDF, serta beranda khusus pengrajin.

---

## Arsitektur & Struktur Folder

```text
src/
??? app/
?   ??? (auth)/          # /login, /daftar, /lupa-sandi, /reset-sandi
?   ??? (admin)/         # /dashboard, /toko, /produk, /akun, /laporan, /laporan-toko, /beranda, /profil
??? components/
?   ??? ui/              # Komponen reusable (Button, Badge, Card, Modal, Select, Pagination)
?   ??? layout/          # Sidebar, Header, AdminShell, FreshOnNavigate, ThemeToggle
?   ??? feedback/        # Skeleton & ErrorPanel
??? lib/
?   ??? api/             # server.ts (fetch + cache), client.ts, config.ts
?   ??? actions/         # Next.js Server Actions + validasi sesi & izin
?   ??? validation/      # Skema validasi form & unggah berkas
?   ??? dal.ts           # Server-only Data Access Layer
??? context/             # ThemeContext, ToastContext, AdminShellContext
??? hooks/               # Custom React hooks
??? types/               # Model TypeScript
??? proxy.ts             # Route guard Next.js 16
```

---

## Panduan Menjalankan Aplikasi

1. **Install dependensi:**
   ```bash
   npm install
   ```
2. **Konfigurasi environment:**
   ```bash
   cp .env.example .env.local
   # Atur NEXT_PUBLIC_API_URL=http://localhost:4000/api (atau https://api.keramikdinoyoweb.my.id/api)
   ```
3. **Jalankan server development:**
   ```bash
   npm run dev          # http://localhost:3000
   ```
4. **Build, lint, dan pengujian:**
   ```bash
   npm run lint
   npm run build
   npm test
   ```

---

## Daftar Library Utama (`package.json`)

| Library | Kegunaan |
| --- | --- |
| `next` (`16.3.8`), `react` (`19.2.8`) | Framework App Router, Server Components, Server Actions, Partial Prerendering |
| `typescript`, `tailwindcss` (`^4`) | Pengetikan statis dan styling utility-first berbasis design token Figma |
| `leaflet`, `react-leaflet` | Peta interaktif sebaran lorong & pemilih koordinat toko |
| `@radix-ui/react-select`, `lucide-react` | Komponen dropdown aksesibel dan ikon antarmuka |
| `vitest`, `@testing-library/react` | Pengujian unit & komponen UI |
