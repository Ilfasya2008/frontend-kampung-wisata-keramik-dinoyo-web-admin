"use client";

import { BadgeCheck, FileCheck2, Flame, ListChecks, ShieldCheck, Store } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";

const TITLE_ID = "kriteria-kurasi-title";

const KRITERIA_KURASI = [
  {
    icon: FileCheck2,
    judul: "Legalitas & Identitas Pengrajin",
    deskripsi:
      "Memiliki NIB atau surat keterangan usaha aktif, kesesuaian NIK dengan foto KTP penanggung jawab, serta berdomisili di lorong Kampung Wisata Keramik Dinoyo.",
  },
  {
    icon: Flame,
    judul: "Keaslian Karya & Proses Produksi Dinoyo",
    deskripsi:
      "Produk kriya dibentuk, diglasir, atau dibakar langsung di studio/bengkel anggota paguyuban dengan mencantumkan bahan dan teknik pembuatan secara jujur.",
  },
  {
    icon: Store,
    judul: "Kelengkapan Etalase & Kesiapan Kunjungan Studio",
    deskripsi:
      "Profil toko memuat foto sampul asli, deskripsi minimal 50 karakter, alamat dan titik koordinat akurat, jam buka jelas, minimal satu produk katalog, serta kontak WhatsApp aktif.",
  },
] as const;

export function VerificationStandardCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <section className="flex flex-col gap-5 rounded-2xl bg-surface-container p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex min-w-0 items-start gap-4">
          <IconTile tone="solid-primary" size="lg">
            <ShieldCheck />
          </IconTile>
          <div className="min-w-0">
            <h2 className="text-xl leading-7 font-semibold text-on-surface sm:text-[22px]">Standar Verifikasi Paguyuban Dinoyo</h2>
            <p className="mt-1 max-w-md text-xs leading-[18px] text-on-surface-variant">
              Gerai berstatus &lsquo;Terverifikasi&rsquo; berhak menerima pemesanan publik, workshop wisatawan terpadu, dan etalase digital resmi
              dinas pariwisata.
            </p>
          </div>
        </div>
        <Button variant="outline" onClick={() => setOpen(true)} className="self-start sm:self-center">
          <ListChecks className="size-4" aria-hidden />
          Kriteria Kurasi Dinoyo
        </Button>
      </section>

      <Modal open={open} onClose={() => setOpen(false)} labelledBy={TITLE_ID} className="max-w-lg" accentBar>
        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <div className="flex items-start gap-3 pr-10">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary-container text-secondary">
              <BadgeCheck className="size-5" aria-hidden />
            </span>
            <div>
              <h2 id={TITLE_ID} className="font-serif text-xl font-bold text-on-surface">
                Kriteria Kurasi Paguyuban Dinoyo
              </h2>
              <p className="mt-0.5 text-xs leading-[18px] text-on-surface-variant">
                Standar resmi verifikasi berkas &amp; akreditasi kuartalan pengrajin sentra keramik Dinoyo
              </p>
            </div>
          </div>

          <ol className="flex flex-col gap-3">
            {KRITERIA_KURASI.map(({ icon: Icon, judul, deskripsi }) => (
              <li key={judul} className="flex items-start gap-3 rounded-xl bg-surface-low p-4">
                <Icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-on-surface">{judul}</h3>
                  <p className="mt-1 text-xs leading-[18px] text-on-surface-variant">{deskripsi}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="flex justify-end">
            <Button variant="tonal" onClick={() => setOpen(false)}>
              Tutup
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
