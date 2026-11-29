import { ChartColumn, MessageCircle, Store } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn, formatAngka } from "@/lib/utils";
import type { LaporanData } from "@/types";

const RANK_COLORS = ["bg-primary", "bg-secondary", "bg-tertiary", "bg-outline", "bg-outline"];

export function VisitTrendChart({
  trenWhatsapp,
  periodeLabel,
  totalKlik,
}: {
  trenWhatsapp: LaporanData["trenWhatsapp"];
  periodeLabel: string;
  totalKlik: number;
}) {
  const maxValue = Math.max(0, ...trenWhatsapp.map((item) => item.klik));

  return (
    <Card>
      <SectionTitle
        variant="sans"
        icon={<ChartColumn className="mt-1 size-5 shrink-0 text-primary" aria-hidden />}
        title="Tren Klik WhatsApp"
        description={`Riwayat klik kontak WhatsApp pengrajin dalam ${periodeLabel}.`}
        aside={<Badge tone="secondary">{formatAngka(totalKlik)} klik</Badge>}
      />

      {totalKlik === 0 || maxValue === 0 ? (
        <div className="mt-6 flex min-h-48 flex-col items-center justify-center gap-2 rounded-2xl bg-surface-low p-6 text-center">
          <MessageCircle className="size-8 text-outline" aria-hidden />
          <p className="text-sm font-semibold text-on-surface-variant">Belum ada klik WhatsApp tercatat pada periode ini.</p>
        </div>
      ) : (
        <figure className="mt-6 rounded-2xl bg-surface-low p-4 sm:p-6">
          <div className="scrollbar-thin relative overflow-x-auto">
            <div
              className="flex h-60 min-w-[420px] items-end justify-between gap-3 border-b border-outline-variant/50 pt-8 sm:h-64"
              role="img"
              aria-label={`Grafik tren klik WhatsApp ${periodeLabel}`}
            >
              {trenWhatsapp.map((bucket) => (
                <div key={bucket.tanggal} className="flex h-full flex-1 flex-col items-center justify-end">
                  <div className="relative flex h-full w-full max-w-[72px] items-end justify-center">
                    <div
                      className="relative w-full max-w-10 rounded-t-md bg-secondary transition-[height]"
                      style={{ height: `${(bucket.klik / maxValue) * 100}%` }}
                      title={`${bucket.label}: ${bucket.klik} klik`}
                    >
                      {bucket.klik > 0 && (
                        <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[11px] font-bold whitespace-nowrap text-on-surface">
                          {formatAngka(bucket.klik)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="flex min-w-[420px] justify-between gap-3 pt-2">
              {trenWhatsapp.map((bucket) => (
                <span key={bucket.tanggal} className="flex-1 text-center text-[11px] font-semibold text-on-surface-variant">
                  {bucket.label}
                </span>
              ))}
            </div>
          </div>
        </figure>
      )}
    </Card>
  );
}

export function TopWhatsappShopsCard({ toko }: { toko: LaporanData["topTokoWhatsapp"] }) {
  return (
    <Card>
      <SectionTitle
        variant="sans"
        icon={<Store className="mt-1 size-5 shrink-0 text-secondary" aria-hidden />}
        title="Toko Paling Banyak Dihubungi"
        description="Gerai pengrajin dengan klik kontak WhatsApp terbanyak pada periode terpilih."
      />
      {toko.length === 0 ? (
        <p className="mt-5 rounded-xl bg-surface-low p-4 text-xs text-on-surface-variant">
          Belum ada toko yang dihubungi melalui WhatsApp pada periode ini.
        </p>
      ) : (
        <ol className="mt-5 flex flex-col gap-3">
          {toko.map((item, index) => (
            <li key={item.slug} className="flex items-center gap-3 rounded-xl bg-surface-low p-3">
              <span
                className={cn(
                  "inline-flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white",
                  RANK_COLORS[index] ?? "bg-outline",
                )}
              >
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-on-surface">{item.nama}</p>
                <p className="truncate text-[11px] leading-[17px] text-on-surface-variant">{item.lokasiGang}</p>
              </div>
              <Badge tone="secondary">{formatAngka(item.klik)} klik</Badge>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
