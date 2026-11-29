import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CategoryDistributionCard } from "@/app/(admin)/laporan/components/CategoryDistributionCard";
import { DistrictDistributionCard } from "@/app/(admin)/laporan/components/DistrictDistributionCard";
import { ReportStats } from "@/app/(admin)/laporan/components/ReportStats";
import { TopWhatsappShopsCard, VisitTrendChart } from "@/app/(admin)/laporan/components/VisitTrendChart";

describe("Laporan admin components (live database contract)", () => {
  it("ReportStats renders live catalog & WhatsApp counts, signed negative growth without +-, and null-growth fallback", () => {
    const baseRingkasan = {
      toko: { total: 14, terverifikasi: 11, menunggu: 2, aktifPublik: 10 },
      produk: { total: 48, tersedia: 39, preorder: 5, habis: 4, aktifPublik: 44 },
      pengrajin: { total: 16, aktif: 13, menunggu: 2, ditangguhkan: 1 },
      whatsapp: { totalKlik: 24, periodeSebelumnya: 30, pertumbuhan: -20, rataHarian: 0.8 },
    };

    const { rerender, container } = render(<ReportStats ringkasan={baseRingkasan} />);

    expect(screen.getByText("Toko Terdaftar")).toBeTruthy();
    expect(screen.getByText("11 terverifikasi")).toBeTruthy();
    expect(screen.getByText("10 tampil publik")).toBeTruthy();
    expect(screen.getByText("Katalog Produk")).toBeTruthy();
    expect(screen.getByText("39 tersedia")).toBeTruthy();
    expect(screen.getByText("4 habis")).toBeTruthy();
    expect(screen.getByText("Akun Pengrajin")).toBeTruthy();
    expect(screen.getByText("13 aktif")).toBeTruthy();
    expect(screen.getByText("Klik WhatsApp")).toBeTruthy();
    expect(screen.getByText("-20%")).toBeTruthy();
    expect(screen.queryByText("+-20%")).toBeNull();
    expect(screen.getByText("0.8 klik/hari")).toBeTruthy();
    expect(container.textContent).not.toContain("Oktober 2024");
    expect(container.textContent).not.toContain("Rp 148,5 Jt");

    rerender(
      <ReportStats
        ringkasan={{
          ...baseRingkasan,
          whatsapp: { totalKlik: 5, periodeSebelumnya: 0, pertumbuhan: null, rataHarian: 0.7 },
        }}
      />,
    );
    expect(screen.getByText("Periode aktif")).toBeTruthy();
  });

  it("VisitTrendChart renders clean empty state on 0 clicks and proportional bars without NaN% on real clicks", () => {
    const { container, rerender } = render(
      <VisitTrendChart
        trenWhatsapp={[
          { label: "Sen, 23 Nov", tanggal: "2026-11-23", klik: 0 },
          { label: "Sel, 24 Nov", tanggal: "2026-11-24", klik: 0 },
        ]}
        periodeLabel="7 hari terakhir"
        totalKlik={0}
      />,
    );

    expect(screen.getByText("Belum ada klik WhatsApp tercatat pada periode ini.")).toBeTruthy();
    expect(container.innerHTML).not.toContain("NaN%");

    rerender(
      <VisitTrendChart
        trenWhatsapp={[
          { label: "Sen, 23 Nov", tanggal: "2026-11-23", klik: 4 },
          { label: "Sel, 24 Nov", tanggal: "2026-11-24", klik: 8 },
        ]}
        periodeLabel="7 hari terakhir"
        totalKlik={12}
      />,
    );

    expect(container.innerHTML).not.toContain("NaN%");
    const bar1 = container.querySelector("[title='Sen, 23 Nov: 4 klik']") as HTMLElement;
    const bar2 = container.querySelector("[title='Sel, 24 Nov: 8 klik']") as HTMLElement;
    expect(bar1.style.height).toBe("50%");
    expect(bar2.style.height).toBe("100%");
  });

  it("DistrictDistributionCard, CategoryDistributionCard, and TopWhatsappShopsCard render real data and empty states", () => {
    const { container } = render(
      <>
        <DistrictDistributionCard
          sebaran={[
            { nama: "Gang IX", jumlahToko: 6, tokoAktif: 5, persen: 60 },
            { nama: "Gang X", jumlahToko: 4, tokoAktif: 3, persen: 40 },
          ]}
        />
        <CategoryDistributionCard kategori={[{ nama: "Vas & Guci", jumlahProduk: 12, persen: 100 }]} />
        <TopWhatsappShopsCard toko={[{ slug: "sari-asih", nama: "Keramik Sari Asih", lokasiGang: "Gg. IX No. 12", klik: 9 }]} />
      </>,
    );

    expect(screen.getByText("Sebaran Lokasi Toko")).toBeTruthy();
    expect(screen.getByText("6 toko · 5 tampil publik")).toBeTruthy();
    expect(screen.getByText("Distribusi Kategori Produk")).toBeTruthy();
    expect(screen.getByText("12 produk")).toBeTruthy();
    expect(screen.getByText("Toko Paling Banyak Dihubungi")).toBeTruthy();
    expect(screen.getByText("Keramik Sari Asih")).toBeTruthy();
    expect(screen.getByText("9 klik")).toBeTruthy();
    expect(container.textContent).not.toContain("Oktober 2024");
  });
});
