"use client";

import { FileImage, Package, Plus, RefreshCw, Store } from "lucide-react";
import { useState } from "react";
import Image from "next/image";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { KategoriProduk, Produk, Toko, TokoFormValues } from "@/types";
import { TokoForm } from "./form/TokoForm";
import { ProdukManager } from "../../produk/components/ProdukManager";

interface ShopDetailManagerProps {
  toko: Toko;
  initialValues: TokoFormValues;
  produkList: Produk[];
  kategoriList: KategoriProduk[];
  canViewKtp: boolean;
}

export function ShopDetailManager({ toko, initialValues, produkList, kategoriList, canViewKtp }: ShopDetailManagerProps) {
  const [activeTab, setActiveTab] = useState<"profil" | "produk" | "ktp">("profil");
  const [ktpState, setKtpState] = useState<"loading" | "loaded" | "error">("loading");
  const [ktpRetry, setKtpRetry] = useState(0);

  const kategori = Array.from(new Set([...kategoriList.map((k) => k.nama), ...produkList.map((p) => p.kategori)])).map((nama) => ({ nama, jumlah: 0 }));

  return (
    <div className="flex flex-col gap-6">
      {/* Tab Switcher */}
      <div role="tablist" aria-label="Bagian toko" className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/30 pb-3">
        <div className="flex items-center gap-2">
          <button
            id="tab-profil"
            role="tab"
            aria-selected={activeTab === "profil"}
            aria-controls="panel-profil"
            type="button"
            onClick={() => setActiveTab("profil")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
              activeTab === "profil" ? "bg-primary text-on-primary shadow-sm" : "bg-surface-lowest text-on-surface hover:bg-surface-high",
            )}
          >
            <Store className="size-4" /> Profil Toko
          </button>
          {canViewKtp && (
            <button
              id="tab-ktp"
              role="tab"
              aria-selected={activeTab === "ktp"}
              aria-controls="panel-ktp"
              type="button"
              onClick={() => {
                setKtpState("loading");
                setActiveTab("ktp");
              }}
              className={cn(
                "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
                activeTab === "ktp" ? "bg-primary text-on-primary shadow-sm" : "bg-surface-lowest text-on-surface hover:bg-surface-high",
              )}
            >
              <FileImage className="size-4" /> Foto KTP
            </button>
          )}
          <button
            id="tab-produk"
            role="tab"
            aria-selected={activeTab === "produk"}
            aria-controls="panel-produk"
            type="button"
            onClick={() => setActiveTab("produk")}
            className={cn(
              "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition",
              activeTab === "produk"
                ? "bg-primary text-on-primary shadow-sm"
                : "bg-surface-lowest text-on-surface hover:bg-surface-high",
            )}
          >
            <Package className="size-4" />
            Katalog Produk ({produkList.length})
          </button>
        </div>

        {activeTab === "produk" && (
          <ButtonLink href={`/produk/tambah?toko=${encodeURIComponent(toko.slug)}`} size="sm">
            <Plus className="size-4" />
            Tambah Produk ke Toko Ini
          </ButtonLink>
        )}
      </div>

      {activeTab === "profil" && (
        <div role="tabpanel" id="panel-profil" aria-labelledby="tab-profil" className="flex flex-col gap-4">
          <TokoForm
            mode="edit"
            slug={toko.slug}
            initialValues={initialValues}
            coverPhoto={toko.foto}
            initialGallery={toko.galeri ?? []}
            lastSaved={toko.diperbarui}
          />
        </div>
      )}

      {activeTab === "produk" && (
        <div role="tabpanel" id="panel-produk" aria-labelledby="tab-produk" className="flex flex-col gap-4">
          <div className="rounded-2xl bg-surface-lowest p-5 shadow-card">
            <div className="flex items-center justify-between pb-4">
              <div>
                <h3 className="font-serif text-xl font-bold text-on-surface">Katalog Produk {toko.nama}</h3>
                <p className="text-xs text-on-surface-variant">Kelola daftar karya, harga, dan ketersediaan stok khusus untuk toko ini.</p>
              </div>
            </div>
            <ProdukManager
              initialProduk={produkList}
              kategori={kategori}
              totalKoleksi={produkList.length}
              modePengrajin={true}
            />
          </div>
        </div>
      )}

      {activeTab === "ktp" && canViewKtp && (
        <div role="tabpanel" id="panel-ktp" aria-labelledby="tab-ktp" className="flex flex-col items-center gap-3 rounded-2xl bg-surface-lowest p-4">
          {ktpState !== "error" && (
            <Image
              key={ktpRetry}
              unoptimized
              src={`/api/toko/${encodeURIComponent(toko.slug)}/foto-ktp?v=${ktpRetry}`}
              alt={`KTP ${toko.pemilik}`}
              width={1200}
              height={800}
              onLoad={() => setKtpState("loaded")}
              onError={() => setKtpState("error")}
              className="mx-auto max-h-[70vh] w-auto object-contain"
            />
          )}
          <p role="status" aria-live="polite" className="text-sm text-on-surface-variant">
            {ktpState === "loading" ? "Memuat foto KTP…" : ktpState === "error" ? "Foto KTP gagal dimuat atau tidak lagi tersedia." : "Foto KTP berhasil dimuat."}
          </p>
          {ktpState === "error" && (
            <Button
              variant="tonal"
              size="sm"
              onClick={() => {
                setKtpRetry((n) => n + 1);
                setKtpState("loading");
              }}
            >
              <RefreshCw className="size-3.5" aria-hidden />
              Coba Lagi
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

