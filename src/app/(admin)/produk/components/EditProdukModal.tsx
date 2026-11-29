"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { TextField, SelectField } from "@/components/ui/FormField";
import type { Produk, StatusProduk } from "@/types";
import {
  BAHAN_LAINNYA,
  BAHAN_OPTIONS,
  isPresetBahan,
  isPresetTeknik,
  STATUS_PRODUK_OPTIONS,
  TEKNIK_LAINNYA,
  TEKNIK_OPTIONS,
  validateBahan,
  validateTeknik,
} from "./form/produkFormConfig";

interface EditProdukModalProps {
  produk: Produk | null;
  open: boolean;
  kategoriList: string[];
  onClose: () => void;
  onSave: (id: number, data: { nama: string; harga: number; status: StatusProduk; kategori: string; bahan: string; teknik: string }) => Promise<void>;
}

export function EditProdukModal({ produk, open, kategoriList, onClose, onSave }: EditProdukModalProps) {
  if (!produk || !open) return null;
  return <EditProdukForm key={produk.id} produk={produk} open={open} kategoriList={kategoriList} onClose={onClose} onSave={onSave} />;
}

function EditProdukForm({ produk, open, kategoriList, onClose, onSave }: EditProdukModalProps & { produk: Produk }) {
  const [nama, setNama] = useState(produk.nama);
  const [harga, setHarga] = useState(produk.harga);
  const [status, setStatus] = useState<StatusProduk>(produk.status);
  const [kategori, setKategori] = useState(produk.kategori);
  const [customBahan, setCustomBahan] = useState(() => !isPresetBahan(produk.bahan));
  const [bahan, setBahan] = useState(produk.bahan);
  const [bahanError, setBahanError] = useState<string>();
  const [customTeknik, setCustomTeknik] = useState(() => !isPresetTeknik(produk.teknik));
  const [teknik, setTeknik] = useState(produk.teknik);
  const [teknikError, setTeknikError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const errTeknik = validateTeknik(teknik);
    const errBahan = validateBahan(bahan);
    if (errTeknik || errBahan) {
      setTeknikError(errTeknik);
      setBahanError(errBahan);
      return;
    }
    setLoading(true);
    setError(null);
    setTeknikError(undefined);
    setBahanError(undefined);
    try {
      await onSave(produk.id, {
        nama: nama.trim(),
        harga: Number(harga),
        status,
        kategori,
        bahan: bahan.trim(),
        teknik: teknik.trim(),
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
          value={customTeknik ? TEKNIK_LAINNYA : teknik}
          onValueChange={(val) => {
            if (val === TEKNIK_LAINNYA) {
              setCustomTeknik(true);
              setTeknik("");
            } else {
              setCustomTeknik(false);
              setTeknik(val);
            }
            setTeknikError(undefined);
          }}
          options={TEKNIK_OPTIONS.map((t) => ({ value: t.value, label: t.label }))}
          error={customTeknik ? undefined : teknikError}
        />
        {customTeknik && (
          <TextField
            label="Teknik Pembuatan Lainnya"
            required
            placeholder="mis. Pembakaran Raku, Glasir Abu Jerami"
            maxLength={80}
            value={teknik}
            onChange={(e) => {
              setTeknik(e.target.value);
              if (teknikError) setTeknikError(undefined);
            }}
            error={teknikError}
          />
        )}
        <SelectField
          label="Bahan"
          value={customBahan ? BAHAN_LAINNYA : bahan}
          onValueChange={(val) => {
            if (val === BAHAN_LAINNYA) {
              setCustomBahan(true);
              setBahan("");
            } else {
              setCustomBahan(false);
              setBahan(val);
            }
            setBahanError(undefined);
          }}
          options={BAHAN_OPTIONS.map((b) => ({ value: b.value, label: b.label }))}
          error={customBahan ? undefined : bahanError}
        />
        {customBahan && (
          <TextField
            label="Bahan Lainnya"
            required
            placeholder="mis. Tanah Liat Putih Kasongan, Stoneware Hitam"
            maxLength={80}
            value={bahan}
            onChange={(e) => {
              setBahan(e.target.value);
              if (bahanError) setBahanError(undefined);
            }}
            error={bahanError}
          />
        )}
        <div className="mt-2 flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>Batal</Button>
          <Button type="submit" variant="primary" isLoading={loading}>Simpan Perubahan</Button>
        </div>
      </form>
    </Modal>
  );
}
