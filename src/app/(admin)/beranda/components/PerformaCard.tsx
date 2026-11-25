import { ArrowRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { cn, formatAngka } from "@/lib/utils";
import type { BerandaData } from "@/types";

export function PerformaCard({ performa, className }: { performa: BerandaData["performa"]; className?: string }) {
  const max = Math.max(1, ...performa.tujuhHari.map((item) => item.klikWhatsapp));
  const peak = performa.tujuhHari.reduce<(typeof performa.tujuhHari)[number] | null>((best, item) => !best || item.klikWhatsapp > best.klikWhatsapp ? item : best, null);

  return (
    <section className={cn("flex flex-col gap-6 rounded-2xl bg-surface-lowest p-5 shadow-card sm:p-6", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-on-surface sm:text-2xl">Klik WhatsApp 7 Hari Terakhir</h2>
          <p className="text-xs text-on-surface-variant">Tombol WhatsApp toko Anda dibuka dari direktori.</p>
        </div>
        <Link href="/laporan-toko" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          Laporan lengkap <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>

      <div className="flex items-center gap-3 rounded-xl bg-secondary-container p-4">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-lg text-secondary"><MessageCircle aria-hidden /></span>
        <div>
          <p className="text-[11px] font-semibold text-on-surface-variant uppercase">Klik WhatsApp tercatat</p>
          <p className="font-serif text-2xl font-bold text-on-surface">{formatAngka(performa.klikWhatsapp)}</p>
        </div>
      </div>

      {performa.klikWhatsapp === 0 ? (
        <div className="rounded-2xl bg-surface-low p-6 text-center">
          <p className="font-semibold text-on-surface">Belum ada klik WhatsApp</p>
          <p className="mt-1 text-sm text-on-surface-variant">Belum ada pengunjung yang membuka WhatsApp dari direktori dalam 7 hari terakhir.</p>
          <p className="mt-2 text-xs text-on-surface-variant">Bagikan tautan toko dan pastikan nomor WhatsApp aktif.</p>
        </div>
      ) : (
        <figure className="rounded-2xl bg-surface-low p-4 sm:p-5">
          <figcaption className="mb-4 flex justify-between gap-3 text-sm text-on-surface-variant">
            <span>Klik per hari</span>
            {peak && <span>Terbanyak: <strong className="text-on-surface">{peak.hari}</strong></span>}
          </figcaption>
          <div className="flex h-44 items-end justify-between gap-2 border-b border-outline-variant/50 pt-5 sm:gap-4" aria-hidden="true">
            {performa.tujuhHari.map((item) => (
              <div key={item.tanggal} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-xs font-semibold text-on-surface">{item.klikWhatsapp}</span>
                <div className="w-full max-w-8 rounded-t-md bg-secondary" style={{ height: `${Math.max(item.klikWhatsapp ? 4 : 0, (item.klikWhatsapp / max) * 100)}%` }} />
              </div>
            ))}
          </div>
          <div className="flex justify-between gap-2 pt-2 sm:gap-4" aria-hidden="true">
            {performa.tujuhHari.map((item) => <span key={item.tanggal} className="flex-1 text-center text-xs font-semibold text-on-surface-variant">{item.hari}</span>)}
          </div>
          <ul className="sr-only">
            {performa.tujuhHari.map((item) => <li key={item.tanggal}>{item.tanggal}: {item.klikWhatsapp} klik WhatsApp</li>)}
          </ul>
        </figure>
      )}
    </section>
  );
}
