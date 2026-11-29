import { BadgeCheck, Package, ShieldCheck, Store, UserRoundCog, type LucideIcon } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeTone } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconTile } from "@/components/ui/IconTile";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { formatRelatif, inisial } from "@/lib/utils";
import type { AktivitasAudit } from "@/types";

const JENIS_META: Record<AktivitasAudit["jenis"], { label: string; tone: BadgeTone; icon: LucideIcon }> = {
  akun: { label: "Akun", tone: "secondary", icon: UserRoundCog },
  verifikasi: { label: "Verifikasi", tone: "tertiary", icon: BadgeCheck },
  toko: { label: "Toko", tone: "primary", icon: Store },
  produk: { label: "Produk", tone: "neutral", icon: Package },
};

/** Log aktivitas & verifikasi akun pengrajin dari tabel audit_log. */
export function AccountActivityLog({ riwayat }: { riwayat: AktivitasAudit[] }) {
  return (
    <Card padding="none">
      <SectionTitle
        className="p-4 sm:p-6"
        icon={
          <IconTile tone="secondary">
            <ShieldCheck />
          </IconTile>
        }
        title="Riwayat Aktivitas Akun"
        description="Jejak pendaftaran, verifikasi berkas KTP, dan perubahan status akun pengrajin"
      />
      {riwayat.length === 0 ? (
        <div className="border-t border-outline-variant/30">
          <EmptyState
            title="Belum ada riwayat aktivitas akun"
            description="Pendaftaran, perubahan status, dan verifikasi akun pengrajin akan muncul di sini."
          />
        </div>
      ) : (
        <ul className="divide-y divide-outline-variant/30 border-t border-outline-variant/30">
          {riwayat.map((item) => {
            const { label, tone, icon: Icon } = JENIS_META[item.jenis];
            return (
              <li key={item.id} className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:gap-4 sm:px-6">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <Avatar name={item.oleh} initials={inisial(item.oleh)} tone="neutral" size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-on-surface">{item.judul}</p>
                    <p className="truncate text-[11px] text-on-surface-variant">Oleh {item.oleh}</p>
                  </div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <Badge tone={tone} icon={<Icon className="size-3" aria-hidden />} className="w-fit">
                    {label}
                  </Badge>
                  <p className="text-xs leading-[18px] text-on-surface">{item.keterangan}</p>
                </div>
                <div className="flex shrink-0 justify-between gap-3 text-[11px] text-on-surface-variant sm:w-44 sm:flex-col sm:items-end sm:gap-0.5">
                  <time dateTime={item.waktu} className="font-semibold text-on-surface">
                    {formatRelatif(item.waktu)}
                  </time>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
