import { Archive, CircleCheck, Clock, Eye, Flame, Sprout } from "lucide-react";
import { MetricCard } from "@/components/ui/MetricCard";
import type { RingkasanProduk } from "@/types";

export function ProdukStats({ ringkasan }: { ringkasan: RingkasanProduk }) {
  return (
    <section aria-label="Ringkasan katalog" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard
        label="Total Koleksi"
        value={ringkasan.totalKoleksi}
        icon={<Sprout />}
        iconTone="primary"
        footer={
          <span className="flex items-center gap-1.5 text-secondary">
            <CircleCheck className="size-3.5" aria-hidden />
            {ringkasan.pengrajin} Pengrajin Terdaftar
          </span>
        }
      />
      <MetricCard
        label="Stok Tersedia"
        value={ringkasan.stokTersedia}
        icon={<Archive />}
        iconTone="secondary"
        footer={
          <span className="flex items-center gap-1.5 text-secondary">
            <CircleCheck className="size-3.5" aria-hidden />
            Siap display &amp; kirim
          </span>
        }
      />
      <MetricCard
        label="Antrean Pre-Order"
        value={ringkasan.preOrder}
        icon={<Flame />}
        iconTone="tertiary"
        footer={
          <span className="flex items-center gap-1.5 text-tertiary-bright">
            <Clock className="size-3.5" aria-hidden />
            Pesanan sesuai permintaan
          </span>
        }
      />
      <MetricCard
        label="Etalase Publik"
        value={ringkasan.aktifPublik}
        icon={<Eye />}
        iconTone="secondary"
        footer={
          <span className="flex items-center gap-1.5 text-secondary">
            <CircleCheck className="size-3.5" aria-hidden />
            {ringkasan.aktifPublik} tampil publik · {ringkasan.habis} habis
          </span>
        }
      />
    </section>
  );
}
