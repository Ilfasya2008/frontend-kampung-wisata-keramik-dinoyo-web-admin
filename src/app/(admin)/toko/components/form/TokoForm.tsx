"use client";

import { Clock, MapPin, MessageCircle, Save, Store } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/context/ToastContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { invalidateCache } from "@/lib/actions/cache";
import { tokoApi } from "@/lib/api/client";
import { CACHE_TAGS } from "@/lib/api/config";
import type { TokoFormValues, TokoGaleriItem } from "@/types";
import { ContactSection } from "./ContactSection";
import { FormActionBar } from "./FormActionBar";
import { IdentitySection } from "./IdentitySection";
import { LocationSection } from "./LocationSection";
import { DEFAULT_MEDIA, type MediaFiles, MediaSection, usePreview } from "./MediaSection";
import { NarrativeSection } from "./NarrativeSection";
import { OperationalSection } from "./OperationalSection";
import { StatusSection } from "./StatusSection";
import { validateTokoForm, type TokoFormErrors } from "./formConfig";

interface TokoFormProps {
  mode: "create" | "edit";
  initialValues: TokoFormValues;
  slug?: string;
  coverPhoto?: string;
  initialGallery?: TokoGaleriItem[];
  lastSaved?: string;
}

export type UpdateField = <K extends keyof TokoFormValues>(field: K, value: TokoFormValues[K]) => void;

/**
 * Formulir toko (tambah & edit). Seluruh nilai form disimpan dalam satu state `values`
 * lalu dibagikan ke setiap seksi (child) beserta fungsi `updateField` lewat props.
 */
export function TokoForm({ mode, initialValues, slug, coverPhoto, initialGallery = [], lastSaved }: TokoFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  const [values, setValues] = useState<TokoFormValues>(initialValues);
  const [errors, setErrors] = useState<TokoFormErrors>({});
  const [submitting, setSubmitting] = useState<"publish" | "draft" | null>(null);
  // Foto sampul baru diunggah setelah data toko tersimpan.
  const [mediaFiles, setMediaFiles] = useState<MediaFiles>({ foto: null });
  const [mediaErrors, setMediaErrors] = useState<{ foto?: string }>({});
  // Mode tambah: foto galeri antre lokal, diunggah berurutan setelah toko dibuat.
  const [queuedGallery, setQueuedGallery] = useState<File[]>([]);
  const [previewOpen, setPreviewOpen] = useState(false);
  const localCoverPreview = usePreview(mediaFiles.foto);
  const previewCoverUrl = localCoverPreview ?? (coverPhoto || DEFAULT_MEDIA);

  const isEdit = mode === "edit";
  useDocumentTitle(values.nama ? `${isEdit ? "Edit" : "Tambah"}: ${values.nama} • Dinoyo Craft Admin` : "Tambah Toko Baru • Dinoyo Craft Admin");

  const hasNewMedia = mediaFiles.foto !== null || queuedGallery.length > 0;
  const isDirty = useMemo(() => hasNewMedia || JSON.stringify(values) !== JSON.stringify(initialValues), [values, initialValues, hasNewMedia]);

  const handleMediaChange = (jenis: "foto", file: File | null) => {
    setMediaFiles((current) => ({ ...current, [jenis]: file }));
    setMediaErrors((current) => ({ ...current, [jenis]: undefined }));
  };

  const updateField: UpdateField = (field, value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  };

  const save = async (intent: "publish" | "draft") => {
    const validationErrors = validateTokoForm(values);
    setErrors(validationErrors);
    if (Object.values(validationErrors).some(Boolean)) {
      showToast("Periksa kembali kolom yang ditandai merah.", "error");
      // useRef: arahkan fokus ke field pertama yang bermasalah langsung lewat DOM.
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true'], [data-invalid='true']")?.focus();
      return;
    }

    setSubmitting(intent);
    const isVerified = values.status === "terverifikasi";
    const payload = {
      ...values,
      aktifPublik: intent === "publish" && isVerified ? values.aktifPublik : false,
      akreditasi: isVerified ? values.akreditasi : false,
    };
    let savedSlug: string;
    let message: string | undefined;
    try {
      const response = isEdit && slug ? await tokoApi.update(slug, payload) : await tokoApi.create(payload);
      savedSlug = response.data.slug;
      message = response.message;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Gagal menyimpan toko", "error");
      setSubmitting(null);
      return;
    }

    // Data toko sudah tersimpan; foto diunggah terpisah jika ada berkas baru.
    const uploadErrors: { foto?: string } = {};
    if (mediaFiles.foto) {
      try {
        await tokoApi.uploadMedia(savedSlug, "foto", mediaFiles.foto);
        setMediaFiles((current) => ({ ...current, foto: null }));
      } catch (error) {
        uploadErrors.foto = error instanceof Error ? error.message : "Berkas gagal diunggah.";
      }
    }

    let galleryFailed = 0;
    if (!isEdit) {
      for (const file of queuedGallery) {
        try {
          await tokoApi.uploadGaleri(savedSlug, file);
        } catch {
          galleryFailed += 1;
        }
      }
    }

    try {
      await invalidateCache([CACHE_TAGS.toko, CACHE_TAGS.dashboard, CACHE_TAGS.beranda]);
    } catch {
      // Cache hanya akan segar sedikit lebih lambat — tidak perlu menghentikan alur.
    }

    if (uploadErrors.foto) {
      showToast(`Data toko tersimpan, tetapi foto sampul gagal diunggah: ${uploadErrors.foto}`, "error");
      setMediaErrors(uploadErrors);
      setSubmitting(null);
      if (isEdit) router.refresh();
      else router.replace(`/toko/${savedSlug}`);
      return;
    }

    if (galleryFailed > 0) {
      showToast(`Data toko tersimpan, tetapi ${galleryFailed} foto galeri gagal diunggah. Tambahkan ulang dari halaman edit.`, "error");
      setSubmitting(null);
      router.replace(`/toko/${savedSlug}`);
      return;
    }

    showToast(intent === "draft" ? "Draf toko tersimpan." : (message ?? "Data toko tersimpan."));
    router.push("/toko");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void save("publish");
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-8">
      <header className="flex flex-col gap-4">
        <Breadcrumb
          items={[
            { label: "Kelola Toko", href: "/toko", icon: <Store /> },
            { label: isEdit ? `Edit ${initialValues.nama}` : "Tambah Toko Baru" },
          ]}
        />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <h1 className="font-serif text-[28px] leading-9 font-bold text-on-surface sm:text-[32px] sm:leading-10">
                Formulir Data Toko Pengrajin Dinoyo
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-container px-3 py-1 text-[11px] font-semibold text-on-secondary-container">
                <span className="size-1.5 rounded-full bg-secondary" aria-hidden />
                {isEdit ? "Mode Pembaruan Aktif" : "Mode Pendaftaran Baru"}
              </span>
            </div>
            <p className="max-w-2xl text-sm leading-[22px] text-on-surface-variant">
              Lengkapi profil studio keramik, narasi warisan seni, serta detail lokasi lorong untuk katalog terverifikasi Kampung Dinoyo.
            </p>
          </div>
          <div className="flex shrink-0 gap-3">
            <ButtonLink href="/toko" variant="tonal" size="lg" >
              Batal
            </ButtonLink>
            <Button type="submit" size="lg" isLoading={submitting === "publish"} disabled={submitting !== null}>
              {submitting !== "publish" && <Save className="size-4" aria-hidden />}
              Simpan Toko
            </Button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <IdentitySection values={values} errors={errors} updateField={updateField} />
          <NarrativeSection value={values.deskripsi} onChange={(deskripsi) => updateField("deskripsi", deskripsi)} />
          <ContactSection values={values} errors={errors} updateField={updateField} />
          <OperationalSection values={values} errors={errors} updateField={updateField} />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <MediaSection saved={coverPhoto} files={mediaFiles} onFileChange={handleMediaChange} uploadErrors={mediaErrors} slug={slug} initialGallery={initialGallery} queuedGallery={queuedGallery} onQueuedGalleryChange={setQueuedGallery} />
          <LocationSection values={values} errors={errors} updateField={updateField} />
          <StatusSection values={values} updateField={updateField} />
        </div>
      </div>

      <FormActionBar
        isDirty={isDirty}
        lastSaved={lastSaved}
        submitting={submitting}
        onSaveDraft={() => void save("draft")}
        onPreview={() => setPreviewOpen(true)}
      />

      <Modal open={previewOpen} onClose={() => setPreviewOpen(false)} labelledBy="preview-toko-title" className="max-w-xl" accentBar>
        <div className="flex flex-col gap-5 p-6">
          <div className="pr-8">
            <p className="text-overline text-secondary">Pratinjau Direktori Publik</p>
            <h2 id="preview-toko-title" className="mt-1 font-serif text-xl font-bold text-on-surface">
              Tampilan Kartu Toko di Halaman Wisatawan
            </h2>
          </div>

          <article className="overflow-hidden rounded-2xl border border-outline-variant/40 bg-surface-lowest shadow-card">
            <div className="relative aspect-[16/9] w-full bg-surface-high">
              <Image
                src={previewCoverUrl}
                alt={values.nama.trim() || "Sampul toko"}
                fill
                sizes="(min-width: 640px) 520px, 100vw"
                className="object-cover"
                unoptimized={previewCoverUrl.startsWith("blob:")}
              />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                <Badge tone={values.status === "terverifikasi" ? "secondary" : values.status === "menunggu" ? "tertiary" : "neutral"}>
                  {values.status === "terverifikasi" ? "Terverifikasi" : values.status === "menunggu" ? "Menunggu Verifikasi" : "Nonaktif"}
                </Badge>
                <Badge tone={values.status === "terverifikasi" && values.aktifPublik ? "primary" : "neutral"}>
                  {values.status === "terverifikasi" && values.aktifPublik ? "Tampil Publik" : "Belum Tampil Publik"}
                </Badge>
              </div>
            </div>

            <div className="flex flex-col gap-3 p-5">
              <div>
                <h3 className="font-serif text-xl font-bold text-on-surface">{values.nama.trim() || "Nama Toko Belum Diisi"}</h3>
                <p className="mt-0.5 text-xs text-on-surface-variant">
                  Pengrajin: {values.pemilik.trim() || "Belum diisi"} • Berdiri {values.tahunBerdiri}
                </p>
              </div>

              {values.kategori.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {values.kategori.map((kat) => (
                    <Badge key={kat} tone="neutral">
                      {kat}
                    </Badge>
                  ))}
                </div>
              )}

              <p className="text-sm leading-relaxed text-on-surface">
                {values.deskripsi.trim() || "Narasi atau deskripsi warisan seni studio belum ditulis."}
              </p>

              <dl className="grid grid-cols-1 gap-2 border-t border-outline-variant/30 pt-3 text-xs text-on-surface-variant">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                  <dd>
                    <span className="font-semibold text-on-surface">{values.wilayah}</span>
                    {values.alamat.trim() ? ` — ${values.alamat.trim()}` : ""}
                  </dd>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-secondary" aria-hidden />
                  <dd>{values.jamBuka.trim() || "Jam operasional belum diatur"}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <MessageCircle className="size-4 shrink-0 text-secondary" aria-hidden />
                  <dd>{values.whatsapp.trim() ? `+62 ${values.whatsapp.replace(/^62|^0/, "")}` : "Nomor WhatsApp belum diisi"}</dd>
                </div>
              </dl>
            </div>
          </article>

          <div className="flex justify-end">
            <Button variant="tonal" onClick={() => setPreviewOpen(false)}>
              Tutup Pratinjau
            </Button>
          </div>
        </div>
      </Modal>
    </form>
  );
}
