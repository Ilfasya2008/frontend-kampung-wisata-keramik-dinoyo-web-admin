"use client";

import { Images, Plus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useToast } from "@/context/ToastContext";
import { invalidateCache } from "@/lib/actions/cache";
import { tokoApi } from "@/lib/api/client";
import { CACHE_TAGS } from "@/lib/api/config";
import { FOTO_ACCEPT, validateFoto } from "@/lib/validation/upload";
import type { TokoGaleriItem } from "@/types";

export const MAX_GALERI_TOKO = 10;

interface GalleryFieldProps {
  /** Mode edit: slug toko — foto langsung diunggah/dihapus. Mode tambah: kosong, foto diantre. */
  slug?: string;
  initialGallery: TokoGaleriItem[];
  queued: File[];
  onQueuedChange: (files: File[]) => void;
}

const tileClass = "relative aspect-square overflow-hidden rounded-xl bg-surface-high";
const iconButtonClass =
  "absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-black/75 text-white shadow transition hover:bg-black focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-50";

function QueuedTile({ file, index, onCancel }: { file: File; index: number; onCancel: () => void }) {
  const url = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return (
    <li className={tileClass}>
      <Image src={url} alt={`Foto galeri baru ${index + 1} (belum diunggah)`} fill unoptimized sizes="160px" className="object-cover" />
      <span className="absolute bottom-2 left-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-semibold text-white">Belum diunggah</span>
      <button type="button" onClick={onCancel} aria-label={`Batalkan foto galeri baru ${index + 1}`} className={iconButtonClass}>
        <X className="size-4" aria-hidden />
      </button>
    </li>
  );
}

/** Galeri Workshop & Karya: maks. 10 foto. Edit = langsung ke server; tambah = antre sampai toko disimpan. */
export function GalleryField({ slug, initialGallery, queued, onQueuedChange }: GalleryFieldProps) {
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [gallery, setGallery] = useState(initialGallery);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [target, setTarget] = useState<TokoGaleriItem | null>(null);

  // Sinkron dengan data server setelah router.refresh().
  const [prevInitial, setPrevInitial] = useState(initialGallery);
  if (prevInitial !== initialGallery) {
    setPrevInitial(initialGallery);
    setGallery(initialGallery);
  }

  const total = gallery.length + queued.length;
  const remaining = MAX_GALERI_TOKO - total;

  const refreshCache = () => invalidateCache([CACHE_TAGS.toko]).catch(() => undefined);

  const handlePick = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (picked.length === 0) return;

    const valid: File[] = [];
    const invalid: string[] = [];
    for (const file of picked) {
      const error = validateFoto(file);
      if (error) invalid.push(`${file.name}: ${error}`);
      else valid.push(file);
    }
    const accepted = valid.slice(0, Math.max(remaining, 0));
    const skipped = valid.length - accepted.length;
    if (skipped > 0) invalid.push(`${skipped} foto melebihi batas ${MAX_GALERI_TOKO} foto.`);
    if (invalid.length > 0) showToast(invalid.join(" "), "error");
    if (accepted.length === 0) return;

    if (!slug) {
      onQueuedChange([...queued, ...accepted]);
      return;
    }

    setUploading(true);
    let uploaded = 0;
    for (const file of accepted) {
      try {
        const response = await tokoApi.uploadGaleri(slug, file);
        setGallery(response.data.galeri ?? []);
        uploaded += 1;
      } catch (error) {
        showToast(`${file.name}: ${error instanceof Error ? error.message : "Gagal mengunggah foto."}`, "error");
      }
    }
    setUploading(false);
    if (uploaded > 0) {
      await refreshCache();
      showToast(`${uploaded} foto galeri ditambahkan.`);
    }
  };

  const confirmDelete = async () => {
    if (!slug || !target) return;
    setDeleting(true);
    try {
      const response = await tokoApi.deleteGaleri(slug, target.id);
      setGallery(response.data.galeri ?? []);
      await refreshCache();
      showToast("Foto galeri dihapus.");
      setTarget(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Gagal menghapus foto.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2 text-xs font-semibold">
        <span className="text-on-surface">Galeri Workshop &amp; Karya</span>
        <span className="rounded-full bg-surface-high px-2.5 py-0.5 text-[11px] text-on-surface-variant tabular-nums">{total}/{MAX_GALERI_TOKO} foto</span>
      </div>

      {total === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-outline-variant bg-surface-lowest px-4 py-8 text-center">
          <Images className="size-8 text-primary" aria-hidden />
          <p className="max-w-xs text-xs leading-[18px] text-on-surface-variant">
            Belum ada foto galeri. Tambahkan foto suasana workshop atau karya keramik untuk tampil di aplikasi mobile.
          </p>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {gallery.map((item, index) => (
            <li key={item.id} className={tileClass}>
              <Image src={item.url} alt={`Foto galeri workshop & karya ${index + 1}`} fill sizes="160px" className="object-cover" />
              <button type="button" disabled={deleting || uploading} onClick={() => setTarget(item)} aria-label={`Hapus foto galeri ${index + 1}`} className={iconButtonClass}>
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
          {queued.map((file, index) => (
            <QueuedTile key={`${file.name}-${file.size}-${file.lastModified}-${index}`} file={file} index={index} onCancel={() => onQueuedChange(queued.filter((_, i) => i !== index))} />
          ))}
        </ul>
      )}

      <input ref={inputRef} type="file" multiple accept={FOTO_ACCEPT} className="sr-only" tabIndex={-1} aria-label="Tambah foto galeri" onChange={handlePick} />
      <Button type="button" variant="tonal" isLoading={uploading} disabled={uploading || remaining <= 0} onClick={() => inputRef.current?.click()}>
        {!uploading && <Plus className="size-4" aria-hidden />}
        {remaining <= 0 ? "Batas foto tercapai" : "Tambah Foto"}
      </Button>
      {!slug && queued.length > 0 && <p className="text-xs leading-[18px] text-on-surface-variant">Foto galeri diunggah otomatis saat toko disimpan.</p>}

      <ConfirmDialog
        open={target !== null}
        title="Hapus foto galeri?"
        description="Foto akan dihapus permanen dari galeri toko dan tidak bisa dikembalikan."
        confirmLabel="Ya, Hapus Foto"
        isLoading={deleting}
        onConfirm={() => void confirmDelete()}
        onClose={() => !deleting && setTarget(null)}
      />
    </div>
  );
}
