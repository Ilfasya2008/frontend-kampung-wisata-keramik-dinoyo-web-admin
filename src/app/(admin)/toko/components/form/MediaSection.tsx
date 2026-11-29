"use client";

import { CircleAlert, CircleCheck, Cloud, ImagePlus, RefreshCw, Upload, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { FormSection } from "@/components/ui/FormSection";
import type { TokoGaleriItem } from "@/types";
import { GalleryField } from "./GalleryField";
import { FOTO_ACCEPT, FOTO_MAX_BYTES, formatBytes, validateFoto } from "@/lib/validation/upload";

/** Aset bawaan panel bila toko belum mengunggah media sendiri. */
export const DEFAULT_MEDIA = "/images/sampul-galeri.jpg";

export type MediaFiles = { foto: File | null };

interface MediaSectionProps {
  /** Media yang sudah tersimpan (URL Vercel Blob). Kosong = memakai aset bawaan. */
  saved?: string;
  /** Berkas baru yang dipilih — baru diunggah ke cloud saat formulir disimpan. */
  files: MediaFiles;
  onFileChange: (jenis: "foto", file: File | null) => void;
  /** Error unggah dari server (mis. 415/422/503), ditampilkan di dekat media terkait. */
  uploadErrors?: Partial<Record<"foto", string>>;
  slug?: string;
  initialGallery?: TokoGaleriItem[];
  queuedGallery?: File[];
  onQueuedGalleryChange?: (files: File[]) => void;
}

const fileNameOf = (url: string) => decodeURIComponent(url.split("?")[0].split("/").pop() ?? url);

/** Object URL untuk pratinjau lokal; dibersihkan saat berkas berganti agar tidak bocor memori. */
export function usePreview(file: File | null) {
  const url = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);
  return url;
}

function mediaStatus(file: File | null, isCloud: boolean) {
  if (file) return { icon: Upload, label: "Diunggah saat disimpan", className: "text-tertiary" };
  if (isCloud) return { icon: Cloud, label: "Tersimpan di cloud", className: "text-secondary" };
  return { icon: CircleCheck, label: "Bawaan", className: "text-on-surface-variant" };
}

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="inline-flex items-start gap-1.5 text-xs leading-[18px] font-medium text-error">
      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

/**
 * Langkah "Pilih File → Validasi" alur unggah untuk foto sampul. Berkas yang lolos
 * validasi browser (tipe & ukuran) ditampilkan sebagai pratinjau lokal; pengunggahan ke
 * Vercel Blob dilakukan TokoForm setelah data toko tersimpan.
 */
export function MediaSection({ saved, files, onFileChange, uploadErrors = {}, slug, initialGallery = [], queuedGallery = [], onQueuedGalleryChange = () => {} }: MediaSectionProps) {
  const [selectErrors, setSelectErrors] = useState<{ foto?: string }>({});

  // useRef ke <input type="file"> tersembunyi — dibuka lewat tombol kustom.
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = usePreview(files.foto);

  const savedUrl = saved || DEFAULT_MEDIA;
  const imageUrl = preview ?? savedUrl;
  const errorOf = selectErrors.foto ?? uploadErrors.foto;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = event.target.files?.[0];
    // Reset nilai input agar memilih berkas yang sama lagi tetap memicu onChange.
    event.target.value = "";
    if (!picked) return;
    const error = validateFoto(picked);
    setSelectErrors((current) => ({ ...current, foto: error }));
    if (!error) onFileChange("foto", picked);
  };

  const cancel = () => {
    onFileChange("foto", null);
    setSelectErrors((current) => ({ ...current, foto: undefined }));
  };

  const fileInput = (label: string) => (
    <input
      ref={inputRef}
      type="file"
      accept={FOTO_ACCEPT}
      className="sr-only"
      onChange={handleChange}
      tabIndex={-1}
      aria-label={label}
      aria-describedby="media-hint"
    />
  );

  const fotoStatus = mediaStatus(files.foto, savedUrl.startsWith("https://"));

  return (
    <FormSection title="Media Galeri" description="Foto sampul workshop dan gerai" icon={<ImagePlus />}>
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs font-semibold">
          <span className="text-on-surface">
            Foto Sampul Workshop / Gerai <span className="text-primary">*</span>
          </span>
          <span className={`inline-flex items-center gap-1 text-[11px] ${fotoStatus.className}`}>
            <fotoStatus.icon className="size-3.5" aria-hidden />
            {fotoStatus.label}
          </span>
        </div>
        <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-surface-high" data-invalid={errorOf ? "true" : undefined}>
          <Image src={imageUrl} alt="Pratinjau foto sampul" fill sizes="(min-width: 1280px) 320px, 100vw" className="object-cover" loading="eager" unoptimized={imageUrl.startsWith("blob:")} />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/70 to-transparent p-4">
            <div className="min-w-0 text-white">
              <p className="truncate text-xs font-semibold">{files.foto ? files.foto.name : fileNameOf(savedUrl)}</p>
              <p className="text-[11px] text-white/80">{files.foto ? `${formatBytes(files.foto.size)} • belum diunggah` : savedUrl.startsWith("https://") ? "Vercel Blob" : "Aset bawaan panel"}</p>
            </div>
            <div className="flex shrink-0 gap-2">
              {files.foto && (
                <button
                  type="button"
                  onClick={cancel}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/60"
                >
                  <X className="size-3.5" aria-hidden />
                  Batal
                </button>
              )}
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur transition hover:bg-black/60"
              >
                <RefreshCw className="size-3.5" aria-hidden />
                Ganti
              </button>
            </div>
          </div>
        </div>
        {fileInput("Unggah foto sampul")}
        <ErrorText message={errorOf} />
      </div>

      <p id="media-hint" className="text-xs leading-[18px] text-on-surface-variant">
        JPG, PNG, atau WebP, maks. {formatBytes(FOTO_MAX_BYTES)}. Format lanskap 16:9 dengan pencahayaan alami studio.
      </p>

      <GalleryField slug={slug} initialGallery={initialGallery} queued={queuedGallery} onQueuedChange={onQueuedGalleryChange} />
    </FormSection>
  );
}

