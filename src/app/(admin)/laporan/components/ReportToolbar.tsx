"use client";

import { CalendarDays, ChevronDown, Download, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { useToast } from "@/context/ToastContext";
import { type SelCsv, tanggalBerkas, unduhCsv } from "@/lib/csv";
import { cn } from "@/lib/utils";
import type { LaporanData, PeriodeLaporan } from "@/types";

const PERIODE_OPTIONS = [
  { value: "7", label: "7 Hari Terakhir" },
  { value: "30", label: "30 Hari Terakhir" },
  { value: "90", label: "90 Hari Terakhir" },
];

const EXPORT_FORMATS = [
  { id: "pdf", label: "Simpan sebagai PDF", icon: FileText },
  { id: "csv", label: "Spreadsheet (CSV / Excel)", icon: FileSpreadsheet },
  { id: "cetak", label: "Cetak Ringkasan", icon: Printer },
] as const;

function barisLaporan(laporan: LaporanData): SelCsv[][] {
  const { ringkasan } = laporan;
  const pertumbuhanLabel =
    ringkasan.whatsapp.pertumbuhan !== null
      ? `, pertumbuhan ${ringkasan.whatsapp.pertumbuhan > 0 ? `+${ringkasan.whatsapp.pertumbuhan}` : ringkasan.whatsapp.pertumbuhan}%`
      : "";

  return [
    ["Laporan Katalog & Trafik WhatsApp", laporan.periodeLabel],
    ["Diperbarui pada", laporan.diperbaruiPada],
    [],
    ["Ringkasan", "Total", "Rincian"],
    [
      "Toko Terdaftar",
      ringkasan.toko.total,
      `${ringkasan.toko.terverifikasi} terverifikasi, ${ringkasan.toko.menunggu} menunggu, ${ringkasan.toko.aktifPublik} tampil publik`,
    ],
    [
      "Katalog Produk",
      ringkasan.produk.total,
      `${ringkasan.produk.tersedia} tersedia, ${ringkasan.produk.preorder} preorder, ${ringkasan.produk.habis} habis, ${ringkasan.produk.aktifPublik} tampil publik`,
    ],
    [
      "Akun Pengrajin",
      ringkasan.pengrajin.total,
      `${ringkasan.pengrajin.aktif} aktif, ${ringkasan.pengrajin.menunggu} menunggu, ${ringkasan.pengrajin.ditangguhkan} ditangguhkan`,
    ],
    [
      "Klik WhatsApp",
      ringkasan.whatsapp.totalKlik,
      `${ringkasan.whatsapp.rataHarian} klik/hari, periode sebelumnya ${ringkasan.whatsapp.periodeSebelumnya}${pertumbuhanLabel}`,
    ],
    [],
    ["Tren Klik WhatsApp", "Rentang Tanggal", "Jumlah Klik"],
    ...laporan.trenWhatsapp.map((t) => [t.label, t.tanggal, t.klik]),
    [],
    ["Lokasi Gang", "Jumlah Toko", "Tampil Publik", "Persentase (%)"],
    ...laporan.sebaranLorong.map((l) => [l.nama, l.jumlahToko, l.tokoAktif, l.persen]),
    [],
    ["Kategori Produk", "Jumlah Produk", "Persentase (%)"],
    ...laporan.sebaranKategori.map((k) => [k.nama, k.jumlahProduk, k.persen]),
    [],
    ["Toko Paling Banyak Dihubungi", "Slug", "Lokasi Gang", "Klik WhatsApp"],
    ...laporan.topTokoWhatsapp.map((t) => [t.nama, t.slug, t.lokasiGang, t.klik]),
  ];
}

export function ReportToolbar({ periode, laporan }: { periode: PeriodeLaporan; laporan: LaporanData }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [isMenuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMenuOpen]);

  const handleExport = (format: (typeof EXPORT_FORMATS)[number]["id"]) => {
    setMenuOpen(false);
    if (format === "csv") {
      unduhCsv(`laporan-katalog-${laporan.periode}h-${tanggalBerkas()}`, barisLaporan(laporan));
      showToast("Laporan diunduh sebagai CSV — bisa dibuka di Excel atau Google Sheets.");
      return;
    }
    if (format === "pdf") showToast('Pilih "Simpan sebagai PDF" pada dialog cetak.', "info");
    setTimeout(() => window.print(), 150);
  };

  return (
    <div className="flex flex-wrap gap-3 print:hidden">
      <FilterSelect
        label="Periode laporan"
        icon={<CalendarDays />}
        value={String(periode)}
        options={PERIODE_OPTIONS}
        onChange={(next) => router.push(`/laporan?periode=${next}`)}
        className="w-auto min-w-52 bg-surface-high"
      />

      <div ref={menuRef} className="relative">
        <Button onClick={() => setMenuOpen((open) => !open)} aria-haspopup="menu" aria-expanded={isMenuOpen} className="h-11">
          <Download className="size-4" aria-hidden />
          Ekspor Laporan
          <ChevronDown className={cn("size-4 transition-transform", isMenuOpen && "rotate-180")} aria-hidden />
        </Button>
        {isMenuOpen && (
          <ul role="menu" className="absolute top-full left-0 z-30 mt-2 w-60 overflow-hidden rounded-xl bg-surface-lowest p-1.5 shadow-float">
            {EXPORT_FORMATS.map(({ id, label, icon: Icon }) => (
              <li key={label} role="none">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleExport(id)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-on-surface hover:bg-surface-low"
                >
                  <Icon className="size-4 text-primary" aria-hidden />
                  {label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
