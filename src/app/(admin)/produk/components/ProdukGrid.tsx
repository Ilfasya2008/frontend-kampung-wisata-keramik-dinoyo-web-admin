"use client";

import Image from "next/image";
import { IMAGE_SIZES } from "@/constants/imageSizes";
import { Badge } from "@/components/ui/Badge";
import { formatRupiah } from "@/lib/utils";
import type { Produk } from "@/types";
import { ProdukActions } from "./produkMeta";
import { STATUS_PRODUK_TONE, produkBadgeTone } from "./produkTone";

interface ProdukGridProps {
  items: Produk[];
  onEdit?: (produk: Produk) => void;
  onDelete: (produk: Produk) => void;
  onVisibility: (produk: Produk) => void;
  visibilityBusy: number | null;
}

/** Tampilan galeri kartu — alternatif tampilan tabel (toggle di bar filter). */
export function ProdukGrid({ items, onEdit, onDelete, onVisibility, visibilityBusy }: ProdukGridProps) {
  return (
    <ul className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 sm:p-6 xl:grid-cols-4">
      {items.map((produk) => (
        <li key={produk.id} className="flex flex-col overflow-hidden rounded-2xl bg-surface-low">
          <div className="relative aspect-square w-full bg-surface-high">
            <Image src={produk.foto} alt={produk.nama} fill sizes={IMAGE_SIZES.gridProduk} className="object-cover" />
            {produk.badge && (
              <Badge tone={produkBadgeTone(produk.badge)} uppercase className="absolute top-3 left-3 text-[10px]">
                {produk.badge}
              </Badge>
            )}
          </div>
          <div className="flex flex-1 flex-col gap-2 p-4">
            <p className="font-semibold text-on-surface">{produk.nama}</p>
            <p className="text-[11px] text-on-surface-variant">
              {produk.toko.nama}
            </p>
            <Badge tone={STATUS_PRODUK_TONE[produk.status]} dot className="w-fit">
              {produk.stokLabel}
            </Badge>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={produk.aktifPublik} disabled={visibilityBusy === produk.id} onChange={() => onVisibility(produk)} /> Tampil publik</label>
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
              <p className="font-semibold text-on-surface">{formatRupiah(produk.harga)}</p>
              <ProdukActions produk={produk} onEdit={onEdit} onDelete={onDelete} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
