import { Award, CircleCheck, CirclePause, Hourglass, Medal } from "lucide-react";
import type { ReactNode } from "react";
import type { BadgeTone } from "@/components/ui/Badge";
import type { BadgeToko, StatusToko } from "@/types";
import { KATEGORI_SPESIALISASI, WILAYAH_LORONG } from "./form/formConfig";

/** Pemetaan status/spesialisasi toko ke warna & ikon badge — dipakai tabel dan kartu mobile. */
export const STATUS_TOKO: Record<StatusToko, { label: string; tone: BadgeTone; icon: ReactNode }> = {
  terverifikasi: { label: "Terverifikasi", tone: "secondary", icon: <CircleCheck className="size-3.5" aria-hidden /> },
  menunggu: { label: "Menunggu Review", tone: "tertiary", icon: <Hourglass className="size-3.5" aria-hidden /> },
  nonaktif: { label: "Nonaktif", tone: "neutral", icon: <CirclePause className="size-3.5" aria-hidden /> },
};

const SPESIALISASI_TONE: Record<string, BadgeTone> = {
  "Semi-Porselen": "secondary",
  Gerabah: "tertiary",
  "Galeri Suvenir": "surface",
  "Workshop Edukasi": "secondary",
  "Keramik Hias": "primary",
  "Porselen Halus": "primary",
  "Gerabah Alami": "tertiary",
  "Guci & Hiasan": "primary",
  "Tableware Kafe": "primary",
  "Edukasi Workshop": "secondary",
  "Custom & Art": "primary",
};

export function spesialisasiTone(spesialisasi: string): BadgeTone {
  return SPESIALISASI_TONE[spesialisasi] ?? "surface";
}

export function TokoBadge({ badge }: { badge?: BadgeToko }) {
  if (badge === "baru") {
    return <span className="rounded bg-tertiary px-1.5 py-0.5 text-[10px] font-bold text-white uppercase dark:text-on-tertiary-container">Baru</span>;
  }
  if (badge === "unggulan") return <Award className="size-4 shrink-0 text-secondary" aria-label="Toko unggulan" />;
  if (badge === "maestro") return <Medal className="size-4 shrink-0 text-tertiary-bright" aria-label="Pengrajin maestro" />;
  return null;
}

export const LOKASI_OPTIONS = [
  { value: "", label: "Semua Wilayah Lorong" },
  // Sama dengan pilihan wilayah di formulir toko & warna di Peta Sebaran Lorong.
  ...WILAYAH_LORONG.map((wilayah) => ({ value: wilayah, label: wilayah })),
];

export const KATEGORI_OPTIONS = [
  { value: "", label: "Semua Kategori Produk" },
  ...KATEGORI_SPESIALISASI.map((kategori) => ({ value: kategori, label: kategori })),
];
