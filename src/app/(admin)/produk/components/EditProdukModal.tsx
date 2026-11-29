"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { TextField, SelectField } from "@/components/ui/FormField";
import type { Produk, StatusProduk } from "@/types";
import { STATUS_PRODUK_OPTIONS, TEKNIK_OPTIONS } from "./form/produkFormConfig";

interface EditProdukModalProps {
  produk: Produk | null;
  open: boolean;
  kategoriList: string[];
  onClose: () => void;
  onSave: (id: number, data: { nama: string; harga: number; status: StatusProduk; kategori: string; bahan: string; teknik: string }) => Promise<void>;
}

export function EditProdukModal({ produk, open, kategoriList, onClose, onSave }: EditProdukModalProps) {
  if (!produk || !open) return null;
  return <EditProdukForm produk={produk} open={open} kategoriList={kategoriList} onClose={onClose} onSave={onSave} />;
}

function EditProdukForm({ produk, open, kategoriList, onClose, onSave }: EditProdukModalProps & { produk: Produk }) {
  const [nama, setNama] = useState(produk.nama);
  const [harga, setHarga] = useState(produk.harga);
  const [status, setStatus] = useState<StatusProduk>(produk.status);
  const [kategori, setKategori] = useState(produk.kategori);
  const [bahan, setBahan] = useState(produk.bahan);
  const [teknik, setTeknik] = useState(produk.teknik);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await onSave(produk.id, {
        nama: nama.trim(),
        harga: Number(harga),
        status,
        kategori,
        bahan: bahan.trim(),
        teknik,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan perubahan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} labelledBy="edit-produk-title" className="max-w-2xl">
      <form onSubmit={handleSubmit} className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="pr-8">
          <h3 id="edit-produk-title" className="font-serif text-2xl font-bold text-on-surface">Edit Karya Keramik</h3>
          <p className="mt-1 text-sm text-on-surface-variant">Perbarui rincian karya di etalase toko.</p>
        </div>
        {error && <div className="rounded-xl bg-error-container p-3.5 text-xs font-semibold text-error">{error}</div>}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <TextField label="Nama Karya" value={nama} onChange={(e) => setNama(e.target.value)} required />
          <TextField label="Harga (Rp)" type="number" value={harga} onChange={(e) => setHarga(Number(e.target.value))} min={1000} step={500} required />
          <SelectField
            label="Status Ketersediaan"
            value={status}
            onValueChange={(val) => setStatus(val as StatusProduk)}
            options={STATUS_PRODUK_OPTIONS.map((o) => ({ value: o.value, label: o.label }))}
          />
          <SelectField
            label="Kategori"
            value={kategori}
            onValueChange={setKategori}
            options={kategoriList.map((k) => ({ value: k, label: k }))}
          />
        </div>
        <SelectField
          label="Teknik Pembuatan"
          value={teknik}
          onValueChange={setTeknik}
          options={TEKNIK_OPTIONS.map((t) => ({ value: t.value, label: t.label }))}
        />
        <TextField label="Bahan" value={bahan} onChange={(e) => setBahan(e.target.value)} required />
        <div className="mt-2 flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Batal</Button>
          <Button type="submit" variant="primary" isLoading={loading}>Simpan Perubahan</Button>
        </div>
      </form>
    </Modal>
  );
}
