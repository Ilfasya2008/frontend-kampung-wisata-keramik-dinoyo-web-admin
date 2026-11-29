import { MessageSquareText, Package, Store, TrendingDown, TrendingUp, Users } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { MetricCard } from "@/components/ui/MetricCard";
import { formatAngka } from "@/lib/utils";
import type { LaporanData } from "@/types";

export function ReportStats({ ringkasan }: { ringkasan: LaporanData["ringkasan"] }) {
  const { toko, produk, pengrajin, whatsapp } = ringkasan;
  const pertumbuhan = whatsapp.pertumbuhan;

  return (
    <section aria-label="Ringkasan laporan" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="Toko Terdaftar"
        value={formatAngka(toko.total)}
        icon={<Store />}
        iconTone="primary"
        footer={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone="secondary" dot>
              {formatAngka(toko.terverifikasi)} terverifikasi
            </Badge>
            <span>{formatAngka(toko.aktifPublik)} tampil publik</span>
          </span>
        }
      />
      <MetricCard
        label="Katalog Produk"
        value={formatAngka(produk.total)}
        icon={<Package />}
        iconTone="secondary"
        footer={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone="secondary" dot>
              {formatAngka(produk.tersedia)} tersedia
            </Badge>
            <span>{formatAngka(produk.habis)} habis</span>
          </span>
        }
      />
      <MetricCard
        label="Akun Pengrajin"
        value={formatAngka(pengrajin.total)}
        icon={<Users />}
        iconTone="tertiary"
        footer={
          <span className="flex flex-wrap items-center gap-2">
            <Badge tone="secondary" dot>
              {formatAngka(pengrajin.aktif)} aktif
            </Badge>
            <span>{formatAngka(pengrajin.menunggu)} menunggu</span>
          </span>
        }
      />
      <MetricCard
        label="Klik WhatsApp"
        value={formatAngka(whatsapp.totalKlik)}
        icon={<MessageSquareText />}
        iconTone="neutral"
        footer={
          <span className="flex flex-wrap items-center gap-2">
            {pertumbuhan !== null ? (
              <Badge
                tone={pertumbuhan < 0 ? "error" : "secondary"}
                icon={pertumbuhan < 0 ? <TrendingDown className="size-3" aria-hidden /> : <TrendingUp className="size-3" aria-hidden />}
              >
                {pertumbuhan > 0 ? `+${pertumbuhan}%` : `${pertumbuhan}%`}
              </Badge>
            ) : (
              <Badge tone="neutral">Periode aktif</Badge>
            )}
            <span>{whatsapp.rataHarian} klik/hari</span>
          </span>
        }
      />
    </section>
  );
}
