import type { Metadata } from "next";
import { Banknote, ChartColumnBig, MessageCircle, Package, Store, TrendingDown, TrendingUp } from "lucide-react";
import { FreshOnNavigate } from "@/components/layout/FreshOnNavigate";
import { MetricCard } from "@/components/ui/MetricCard";
import { Eyebrow, PageHeader } from "@/components/ui/PageHeader";
import { getLaporanToko } from "@/lib/api/server";
import { requirePermission } from "@/lib/dal";
import { formatAngka, formatRupiah } from "@/lib/utils";
import type { PeriodeLaporan } from "@/types";
import { CategoryDistributionCard } from "../laporan/components/CategoryDistributionCard";
import { PeriodeFilter } from "./components/PeriodeFilter";
import { PerTokoTable } from "./components/PerTokoTable";
import { TrenTokoChart } from "./components/TrenTokoChart";
import { UnduhLaporanButton } from "./components/UnduhLaporanButton";

export const metadata: Metadata = { title: "Laporan Kunjungan Toko" };

const PERIODE: PeriodeLaporan[] = [7, 30, 90];

export default async function LaporanTokoPage({ searchParams }: PageProps<"/laporan-toko">) {
  await requirePermission("laporan-toko:read");
  const raw = Number((await searchParams).periode);
  const periode = PERIODE.includes(raw as PeriodeLaporan) ? (raw as PeriodeLaporan) : 30;
  const laporan = await getLaporanToko(periode);
  const { ringkasan } = laporan;
  const pertumbuhan = ringkasan.klikWhatsapp.pertumbuhan;

  return (
    <FreshOnNavigate>
      <PageHeader
        eyebrow={<Eyebrow icon={<ChartColumnBig />}>Analitik Toko Saya • {laporan.periodeLabel}</Eyebrow>}
        title="Laporan Katalog & Trafik Toko"
        description="Pantau status publikasi gerai, ketersediaan katalog produk, rata-rata harga, dan riwayat klik kontak WhatsApp toko Anda."
        actions={<UnduhLaporanButton laporan={laporan} />}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <PeriodeFilter aktif={periode} />
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-on-surface-variant">
          <span className="size-2 animate-pulse rounded-full bg-secondary" aria-hidden />
          Diperbarui {laporan.diperbaruiPada}
        </span>
      </div>

      <section aria-label="Ringkasan toko" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Toko Saya"
          value={formatAngka(ringkasan.toko.total)}
          icon={<Store />}
          iconTone="primary"
          footer={`${ringkasan.toko.terverifikasi} terverifikasi • ${ringkasan.toko.aktifPublik} tampil publik`}
        />
        <MetricCard
          label="Katalog Produk"
          value={formatAngka(ringkasan.produk.total)}
          icon={<Package />}
          iconTone="secondary"
          footer={`${ringkasan.produk.tersedia} tersedia • ${ringkasan.produk.preorder} pre-order • ${ringkasan.produk.habis} habis`}
        />
        <MetricCard
          label="Rata-rata Harga"
          value={formatRupiah(ringkasan.produk.rataHarga)}
          icon={<Banknote />}
          iconTone="tertiary"
          footer={ringkasan.produk.total > 0 ? `Dari ${formatAngka(ringkasan.produk.total)} produk katalog` : "Belum ada produk di katalog"}
        />
        <MetricCard
          label="Klik WhatsApp"
          value={formatAngka(ringkasan.klikWhatsapp.nilai)}
          icon={<MessageCircle />}
          iconTone="secondary"
          footer={
            pertumbuhan !== null ? (
              <span className={pertumbuhan >= 0 ? "inline-flex items-center gap-1 font-semibold text-secondary" : "inline-flex items-center gap-1 font-semibold text-error"}>
                {pertumbuhan >= 0 ? <TrendingUp className="size-3.5" aria-hidden /> : <TrendingDown className="size-3.5" aria-hidden />}
                {pertumbuhan >= 0 ? `+${pertumbuhan}%` : `${pertumbuhan}%`} • {ringkasan.klikWhatsapp.rataHarian} klik/hari
              </span>
            ) : (
              <span>{ringkasan.klikWhatsapp.rataHarian} klik/hari • Periode aktif</span>
            )
          }
        />
      </section>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <TrenTokoChart tren={laporan.tren} periodeLabel={laporan.periodeLabel} totalKlik={ringkasan.klikWhatsapp.nilai} />
          <PerTokoTable perToko={laporan.perToko} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <CategoryDistributionCard kategori={laporan.sebaranKategori} />
        </div>
      </div>
    </FreshOnNavigate>
  );
}
