import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { AccountActivityLog } from "@/app/(admin)/akun/components/AccountActivityLog";
import { KpiGrid } from "@/app/(admin)/dashboard/components/KpiGrid";
import { QuickActions } from "@/app/(admin)/dashboard/components/QuickActions";
import { RecentActivityCard } from "@/app/(admin)/dashboard/components/RecentActivityCard";
import { PerTokoTable } from "@/app/(admin)/laporan-toko/components/PerTokoTable";
import { TrenTokoChart } from "@/app/(admin)/laporan-toko/components/TrenTokoChart";
import { barisLaporanToko } from "@/app/(admin)/laporan-toko/components/UnduhLaporanButton";
import { ProdukStats } from "@/app/(admin)/produk/components/ProdukStats";
import { TokoForm } from "@/app/(admin)/toko/components/form/TokoForm";
import { Sidebar } from "@/components/layout/Sidebar";
import { AdminShellProvider } from "@/context/AdminShellContext";
import { ToastProvider } from "@/context/ToastContext";
import { UserAuthProvider } from "@/lib/user-auth";
import type { AdminUser, AktivitasAudit, LaporanTokoData, TokoFormValues } from "@/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/produk",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("next/dynamic", () => ({
  default: () => () => null,
}));

vi.mock("@/lib/actions/cache", () => ({
  invalidateCache: vi.fn(),
}));

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
});

const adminUser: AdminUser = {
  id: 1,
  nama: "Admin Paguyuban",
  sapaan: "Admin",
  email: "admin@dinoyo.id",
  peran: "Admin Paguyuban",
  role: "admin",
  izin: ["dashboard:read", "toko:read", "produk:read", "akun:read", "laporan:read", "profil:update"],
  tokoSlugs: [],
};

const pengrajinUser: AdminUser = {
  id: 2,
  nama: "Ibu Sari",
  sapaan: "Bu Sari",
  email: "sari@dinoyo.id",
  peran: "Pemilik Toko",
  role: "pengrajin",
  izin: ["beranda:read", "toko:read", "produk:read", "laporan-toko:read", "profil:update"],
  tokoSlugs: ["keramik-sari"],
};

describe("Tahap 2 P1-1: Laporan Toko live components & CSV export", () => {
  const sampleLaporan: LaporanTokoData = {
    sumber: "pelacakan",
    periode: 30,
    periodeLabel: "30 hari terakhir",
    diperbaruiPada: "29 November 2026 10.00 WIB",
    ringkasan: {
      toko: { total: 1, terverifikasi: 1, aktifPublik: 1 },
      produk: { total: 4, tersedia: 3, preorder: 1, habis: 0, rataHarga: 175_000 },
      klikWhatsapp: { nilai: 9, periodeSebelumnya: 6, pertumbuhan: 50, rataHarian: 0.3 },
    },
    tren: [
      { label: "31 Okt–4 Nov", tanggal: "2026-10-31..2026-11-04", klikWhatsapp: 3 },
      { label: "5 Nov–9 Nov", tanggal: "2026-11-05..2026-11-09", klikWhatsapp: 6 },
    ],
    perToko: [
      {
        slug: "keramik-sari",
        nama: "Keramik Sari",
        lokasiGang: "Gg. IX No. 12",
        status: "terverifikasi",
        aktifPublik: true,
        jumlahProduk: 4,
        klikWhatsapp: 9,
      },
    ],
    sebaranKategori: [{ nama: "Keramik Hias", jumlahProduk: 4, persen: 100 }],
  };

  it("renders TrenTokoChart proportional bars & empty state, PerTokoTable live rows, and CSV export rows", () => {
    const { container, rerender } = render(
      <>
        <TrenTokoChart tren={sampleLaporan.tren} periodeLabel="30 hari terakhir" totalKlik={9} />
        <PerTokoTable perToko={sampleLaporan.perToko} />
      </>,
    );

    expect(container.innerHTML).not.toContain("NaN%");
    expect(screen.getByText("Keramik Sari")).toBeTruthy();
    expect(screen.getByText("Terverifikasi")).toBeTruthy();
    expect(screen.getByText("Tampil publik")).toBeTruthy();

    rerender(<TrenTokoChart tren={sampleLaporan.tren.map((t) => ({ ...t, klikWhatsapp: 0 }))} periodeLabel="7 hari terakhir" totalKlik={0} />);
    expect(screen.getByText("Belum ada klik WhatsApp tercatat pada periode ini.")).toBeTruthy();

    const csvRows = barisLaporanToko(sampleLaporan);
    const flat = csvRows.flat().join(" | ");
    expect(flat).toContain("175000");
    expect(flat).toContain("Keramik Sari");
    expect(flat).not.toContain("Simulasi");
  });
});

describe("Tahap 2 P1-2 & P1-3: Live activity logs & Dashboard 4th KPI card", () => {
  const sampleAudit: AktivitasAudit[] = [
    {
      id: "101",
      jenis: "produk",
      judul: "Produk baru ditambahkan",
      keterangan: "Vas Terakota · keramik-sari",
      waktu: new Date().toISOString(),
      oleh: "Ibu Sari",
    },
  ];

  it("renders RecentActivityCard and AccountActivityLog with live AktivitasAudit[] and EmptyState on empty array", () => {
    const { rerender } = render(
      <>
        <RecentActivityCard aktivitas={sampleAudit} />
        <AccountActivityLog riwayat={sampleAudit} />
      </>,
    );

    expect(screen.getAllByText("Produk baru ditambahkan")).toHaveLength(2);
    expect(screen.queryByText("Siti Rahmawati")).toBeNull();

    rerender(
      <>
        <RecentActivityCard aktivitas={[]} />
        <AccountActivityLog riwayat={[]} />
      </>,
    );

    expect(screen.getByText("Belum ada aktivitas tercatat")).toBeTruthy();
    expect(screen.getByText("Belum ada riwayat aktivitas akun")).toBeTruthy();
  });

  it("renders KpiGrid 4th card from statistik.whatsapp", () => {
    render(
      <KpiGrid
        statistik={{
          toko: { nilai: 10, catatan: "8 tampil", lencana: "Aktif" },
          produk: { nilai: 40, catatan: "35 tersedia", lencana: "Katalog" },
          pengrajin: { nilai: 10, catatan: "9 aktif", lencana: "Terverifikasi" },
          whatsapp: { nilai: 18, catatan: "+25% dibanding 7 hari sebelumnya", lencana: "7 hari" },
        }}
      />,
    );

    expect(screen.getByText("Trafik WhatsApp")).toBeTruthy();
    expect(screen.getByText("+25% dibanding 7 hari sebelumnya")).toBeTruthy();
    expect(screen.getByText("7 hari")).toBeTruthy();
  });
});

describe("Tahap 2 P1-4 & P1-5: Sidebar /produk + Pengrajin copy & ProdukStats live aktifPublik", () => {
  it("renders Katalog Produk (/produk) and role-specific labels in Sidebar", () => {
    const { rerender } = render(
      <UserAuthProvider user={pengrajinUser}>
        <AdminShellProvider>
          <Sidebar />
        </AdminShellProvider>
      </UserAuthProvider>,
    );

    expect(screen.getByText("MENU PENGRAJIN")).toBeTruthy();
    expect(screen.getByText("Profil Toko Saya")).toBeTruthy();
    const produkLink = screen.getByRole("link", { name: /katalog produk/i });
    expect(produkLink.getAttribute("href")).toBe("/produk");

    rerender(
      <UserAuthProvider user={adminUser}>
        <AdminShellProvider>
          <Sidebar />
        </AdminShellProvider>
      </UserAuthProvider>,
    );

    expect(screen.getByText("MENU ADMINISTRASI")).toBeTruthy();
    expect(screen.getByText("Kelola Toko & Pengrajin")).toBeTruthy();
  });

  it("renders ProdukStats with live aktifPublik and no hardcoded 1.240°C", () => {
    const { container } = render(
      <ProdukStats
        ringkasan={{
          totalKoleksi: 20,
          pengrajin: 5,
          stokTersedia: 15,
          preOrder: 3,
          habis: 2,
          aktifPublik: 17,
        }}
      />,
    );

    expect(screen.getByText("Etalase Publik")).toBeTruthy();
    expect(screen.getByText(/17 tampil publik/i)).toBeTruthy();
    expect(container.textContent).not.toContain("1.240°C");
  });
});

describe("Tahap 2 P1-6: QuickActions & In-App Pratinjau Halaman Publik", () => {
  const formValues: TokoFormValues = {
    nama: "Galeri Keramik Dinoyo",
    pemilik: "Ibu Sari",
    tahunBerdiri: 2014,
    kategori: ["Gerabah", "Keramik Hias"],
    deskripsi: "Kerajinan tangan asli Dinoyo.",
    wilayah: "Jl. MT Haryono Gg. IX (Sentra Pembakaran Putar)",
    alamat: "No. 14",
    koordinat: "-7.9421, 112.6087",
    whatsapp: "81234567890",
    jamBuka: "Senin - Minggu, 09.00 - 17.00",
    fasilitas: [],
    aktifPublik: true,
    akreditasi: true,
    status: "terverifikasi",
  };

  it("renders QuickActions 4 accurate CRUD links and opens in-app Modal on Pratinjau Halaman Publik without window.open", async () => {
    render(<QuickActions />);
    expect(screen.getByRole("link", { name: /kelola toko pengrajin/i }).getAttribute("href")).toBe("/toko");
    expect(screen.getByRole("link", { name: /kelola katalog produk/i }).getAttribute("href")).toBe("/produk");
    expect(screen.getByRole("link", { name: /kelola akun pengrajin/i }).getAttribute("href")).toBe("/akun");
    expect(screen.getByRole("link", { name: /laporan & ekspor data/i }).getAttribute("href")).toBe("/laporan");

    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    render(
      <UserAuthProvider user={adminUser}>
        <ToastProvider>
          <TokoForm mode="edit" slug="galeri-keramik-dinoyo" initialValues={formValues} />
        </ToastProvider>
      </UserAuthProvider>,
    );

    await userEvent.click(screen.getByRole("button", { name: /pratinjau halaman publik/i }));
    expect(openSpy).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Tampilan Kartu Toko di Halaman Wisatawan")).toBeTruthy();
    expect(screen.getByText("Galeri Keramik Dinoyo")).toBeTruthy();
    openSpy.mockRestore();
  });
});
