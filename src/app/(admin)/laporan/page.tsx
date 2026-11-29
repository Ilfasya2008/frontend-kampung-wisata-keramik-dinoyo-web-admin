import type { Metadata } from "next";
import { House } from "lucide-react";
import { FreshOnNavigate } from "@/components/layout/FreshOnNavigate";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Eyebrow, PageHeader } from "@/components/ui/PageHeader";
import { getLaporan } from "@/lib/api/server";
import { requirePermission } from "@/lib/dal";
import type { PeriodeLaporan } from "@/types";
import { CategoryDistributionCard } from "./components/CategoryDistributionCard";
import { DistrictDistributionCard } from "./components/DistrictDistributionCard";
import { ReportStats } from "./components/ReportStats";
import { ReportToolbar } from "./components/ReportToolbar";
import { TopWhatsappShopsCard, VisitTrendChart } from "./components/VisitTrendChart";

export const metadata: Metadata = { title: "Laporan Katalog & Trafik WhatsApp" };

const PERIODE: PeriodeLaporan[] = [7, 30, 90];

export default async function LaporanPage({ searchParams }: PageProps<"/laporan">) {
  await requirePermission("laporan:read");
  const raw = Number((await searchParams).periode);
  const periode = PERIODE.includes(raw as PeriodeLaporan) ? (raw as PeriodeLaporan) : 30;
  const laporan = await getLaporan(periode);

  return (
    <FreshOnNavigate>
      <div className="flex flex-col gap-5">
        <PageHeader
          eyebrow={
            <div className="flex flex-col gap-3">
              <Breadcrumb items={[{ label: "Beranda", href: "/dashboard", icon: <House /> }, { label: "Laporan Katalog & Trafik" }]} />
              <div className="flex flex-wrap items-center gap-3">
                <Eyebrow tone="secondary" icon={false}>
                  Analitik Katalog &amp; Trafik
                </Eyebrow>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-on-surface-variant">
                  <span className="size-2 animate-pulse rounded-full bg-secondary" aria-hidden />
                  Diperbarui {laporan.diperbaruiPada}
                </span>
              </div>
            </div>
          }
          title="Laporan Katalog & Trafik WhatsApp"
          description="Pantau toko terdaftar, katalog aktif, akun pengrajin, dan kontak WhatsApp Kampung Dinoyo."
        />
        <ReportToolbar periode={laporan.periode} laporan={laporan} />
      </div>
      <ReportStats ringkasan={laporan.ringkasan} />
      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <VisitTrendChart
            trenWhatsapp={laporan.trenWhatsapp}
            periodeLabel={laporan.periodeLabel}
            totalKlik={laporan.ringkasan.whatsapp.totalKlik}
          />
          <TopWhatsappShopsCard toko={laporan.topTokoWhatsapp} />
        </div>
        <div className="grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-1">
          <DistrictDistributionCard sebaran={laporan.sebaranLorong} />
          <CategoryDistributionCard kategori={laporan.sebaranKategori} />
        </div>
      </div>
    </FreshOnNavigate>
  );
}
