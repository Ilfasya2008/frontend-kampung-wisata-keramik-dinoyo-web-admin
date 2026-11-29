import { Store } from "lucide-react";
import Link from "next/link";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { formatAngka } from "@/lib/utils";
import type { LaporanTokoData, StatusToko } from "@/types";

const STATUS_BADGE: Record<StatusToko, { label: string; tone: BadgeTone }> = {
  terverifikasi: { label: "Terverifikasi", tone: "secondary" },
  menunggu: { label: "Menunggu", tone: "tertiary" },
  nonaktif: { label: "Nonaktif", tone: "neutral" },
};

export function PerTokoTable({ perToko }: { perToko: LaporanTokoData["perToko"] }) {
  return (
    <Card padding="none" className="overflow-hidden">
      <div className="p-5 sm:p-6">
        <SectionTitle
          variant="sans"
          icon={<Store className="mt-1 size-5 shrink-0 text-primary" aria-hidden />}
          title="Rincian per Toko"
          description="Status direktori, jumlah koleksi produk, dan klik WhatsApp tiap gerai milik Anda"
        />
      </div>
      {perToko.length === 0 ? (
        <p className="px-6 pb-6 text-sm text-on-surface-variant">Belum ada toko yang tertaut ke akun Anda.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="bg-surface-low text-overline text-on-surface-variant">
              <tr>
                <th scope="col" className="px-6 py-3">Toko</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3">Direktori</th>
                <th scope="col" className="px-4 py-3 text-right">Produk</th>
                <th scope="col" className="px-6 py-3 text-right">Klik WA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant/30">
              {perToko.map((item) => {
                const statusMeta = STATUS_BADGE[item.status];
                return (
                  <tr key={item.slug}>
                    <td className="px-6 py-4">
                      <Link href={`/toko/${item.slug}`} className="font-semibold text-on-surface hover:text-primary hover:underline">
                        {item.nama}
                      </Link>
                      <p className="text-xs text-on-surface-variant">{item.lokasiGang}</p>
                    </td>
                    <td className="px-4 py-4">
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-on-surface-variant">
                      {item.aktifPublik ? "Tampil publik" : "Disembunyikan"}
                    </td>
                    <td className="px-4 py-4 text-right font-semibold tabular-nums">{formatAngka(item.jumlahProduk)}</td>
                    <td className="px-6 py-4 text-right font-semibold tabular-nums">{formatAngka(item.klikWhatsapp)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
