import { Layers } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { cn, formatAngka } from "@/lib/utils";
import type { LaporanData, Tone } from "@/types";

const TONES: Tone[] = ["secondary", "primary", "tertiary", "neutral"];
const PERSEN_COLOR: Partial<Record<Tone, string>> = {
  primary: "text-primary",
  secondary: "text-secondary",
  tertiary: "text-tertiary",
};

export function CategoryDistributionCard({ kategori }: { kategori: LaporanData["sebaranKategori"] }) {
  return (
    <Card>
      <SectionTitle
        variant="sans"
        icon={<Layers className="mt-1 size-5 shrink-0 text-primary" aria-hidden />}
        title="Distribusi Kategori Produk"
        description="Sebaran koleksi katalog berdasarkan kategori keramik."
      />
      {kategori.length === 0 ? (
        <p className="mt-5 rounded-xl bg-surface-low p-4 text-xs text-on-surface-variant">Belum ada produk terdaftar di katalog.</p>
      ) : (
        <ul className="mt-5 flex flex-col gap-5">
          {kategori.map((item, index) => {
            const tone = TONES[index % TONES.length];
            return (
              <li key={item.nama} className="flex flex-col gap-2">
                <div className="flex items-start justify-between gap-3 text-xs font-semibold">
                  <span className="text-on-surface">{item.nama}</span>
                  <span className={cn("shrink-0", PERSEN_COLOR[tone] ?? "text-on-surface")}>{item.persen}%</span>
                </div>
                <ProgressBar value={item.persen} tone={tone} label={`Persentase kategori ${item.nama}`} />
                <p className="text-[11px] text-on-surface-variant">{formatAngka(item.jumlahProduk)} produk</p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
