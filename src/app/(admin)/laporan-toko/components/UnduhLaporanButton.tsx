"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/context/ToastContext";
import { type SelCsv, unduhCsv } from "@/lib/csv";
import type { LaporanTokoData } from "@/types";

export function barisLaporanToko(laporan: LaporanTokoData): SelCsv[][] {
  return [
    ["Laporan Toko & Klik WhatsApp", laporan.periodeLabel],
    ["Diperbarui pada", laporan.diperbaruiPada],
    [],
    ["Ringkasan", "Nilai"],
    ["Total toko saya", laporan.ringkasan.toko.total],
    ["Toko terverifikasi", laporan.ringkasan.toko.terverifikasi],
    ["Toko tampil publik", laporan.ringkasan.toko.aktifPublik],
    ["Total produk katalog", laporan.ringkasan.produk.total],
    ["Produk tersedia", laporan.ringkasan.produk.tersedia],
    ["Produk pre-order", laporan.ringkasan.produk.preorder],
    ["Produk habis", laporan.ringkasan.produk.habis],
    ["Rata-rata harga produk (Rp)", laporan.ringkasan.produk.rataHarga],
    ["Klik WhatsApp", laporan.ringkasan.klikWhatsapp.nilai],
    ["Klik periode sebelumnya", laporan.ringkasan.klikWhatsapp.periodeSebelumnya],
    ["Pertumbuhan klik (%)", laporan.ringkasan.klikWhatsapp.pertumbuhan ?? "-"],
    ["Rata-rata klik harian", laporan.ringkasan.klikWhatsapp.rataHarian],
    [],
    ["Rentang Waktu", "Tanggal", "Klik WhatsApp"],
    ...laporan.tren.map((item) => [item.label, item.tanggal, item.klikWhatsapp]),
    [],
    ["Toko", "Lokasi", "Status", "Tampil Publik", "Jumlah Produk", "Klik WhatsApp"],
    ...laporan.perToko.map((item) => [
      item.nama,
      item.lokasiGang,
      item.status,
      item.aktifPublik ? "Ya" : "Tidak",
      item.jumlahProduk,
      item.klikWhatsapp,
    ]),
    [],
    ["Kategori Produk", "Jumlah Produk", "Persentase (%)"],
    ...laporan.sebaranKategori.map((item) => [item.nama, item.jumlahProduk, item.persen]),
  ];
}

export function UnduhLaporanButton({ laporan }: { laporan: LaporanTokoData }) {
  const { showToast } = useToast();

  const unduh = () => {
    unduhCsv(`laporan-toko-${laporan.periode}-hari`, barisLaporanToko(laporan));
    showToast("Laporan CSV berhasil diunduh.");
  };

  return (
    <Button variant="tonal" size="lg" onClick={unduh}>
      <Download className="size-4" aria-hidden />
      Unduh CSV
    </Button>
  );
}
