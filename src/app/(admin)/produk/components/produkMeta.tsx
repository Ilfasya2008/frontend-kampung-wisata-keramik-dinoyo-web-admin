"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { Produk } from "@/types";

interface ProdukActionsProps {
  produk: Produk;
  onEdit?: (produk: Produk) => void;
  onDelete: (produk: Produk) => void;
}

/** Tombol aksi manajemen produk: edit dan hapus (share dinonaktifkan). */
export function ProdukActions({ produk, onEdit, onDelete }: ProdukActionsProps) {
  const base = "inline-flex size-9 items-center justify-center rounded-lg transition";
  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        className={`${base} bg-surface-low text-on-surface hover:bg-surface-high`}
        aria-label={`Edit ${produk.nama}`}
        title="Edit produk"
        onClick={() => onEdit?.(produk)}
      >
        <Pencil className="size-4" />
      </button>
      <button
        type="button"
        className={`${base} bg-error-container/60 text-error hover:bg-error-container`}
        aria-label={`Hapus ${produk.nama}`}
        title="Hapus produk"
        onClick={() => onDelete(produk)}
      >
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}