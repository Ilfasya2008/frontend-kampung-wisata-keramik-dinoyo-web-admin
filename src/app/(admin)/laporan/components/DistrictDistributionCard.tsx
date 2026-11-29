import { Map as MapIcon } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn } from "@/lib/utils";
import type { LaporanData, Tone } from "@/types";

const TONES: Tone[] = ["primary", "secondary", "tertiary", "neutral"];
const PERSEN_COLOR: Partial<Record<Tone, string>> = {
  primary: "text-primary",
  secondary: "text-secondary",
  tertiary: "text-tertiary",
};

export function DistrictDistributionCard({ sebaran }: { sebaran: LaporanData["sebaranLorong"] }) {
  return (
    <Card>
      <SectionTitle
        variant="sans"
        icon={<MapIcon className="mt-1 size-5 shrink-0 text-on-surface-variant" aria-hidden />}
        title="Sebaran Lokasi Toko"
        description="Distribusi gerai pengrajin terdaftar berdasarkan lokasi gang."
      />
      {sebaran.length === 0 ? (
        <p className="mt-5 rounded-xl bg-surface-low p-4 text-xs text-on-surface-variant">Belum ada data lokasi toko terdaftar.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-5">
          {sebaran.map((lorong, index) => {
            const tone = TONES[index % TONES.length];
            return (
              <li key={lorong.nama} className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3 text-xs font-semibold">
                  <span className="text-on-surface">{lorong.nama}</span>
                  <span className={cn("shrink-0", PERSEN_COLOR[tone] ?? "text-on-surface")}>{lorong.persen}%</span>
                </div>
                <ProgressBar value={lorong.persen} tone={tone} label={`Persentase toko di ${lorong.nama}`} />
                <p className="text-[11px] text-on-surface-variant">
                  {lorong.jumlahToko} toko · {lorong.tokoAktif} tampil publik
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
