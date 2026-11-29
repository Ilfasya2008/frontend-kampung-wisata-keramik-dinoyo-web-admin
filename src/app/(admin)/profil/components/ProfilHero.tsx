"use client";

import { Camera, Loader2, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { useToast } from "@/context/ToastContext";
import { profilApi } from "@/lib/api/client";
import type { ProfilData, StatusAkun } from "@/types";
import { inisial } from "@/lib/utils";
import { FOTO_ACCEPT, validateFoto } from "@/lib/validation/upload";

const STATUS_AKUN: Record<StatusAkun, string> = {
  aktif: "Akun Aktif",
  menunggu: "Menunggu Aktivasi",
  ditangguhkan: "Ditangguhkan",
};

/** Banner profil: avatar (dapat diganti/dihapus) dan identitas akun. */
export function ProfilHero({ profil }: { profil: ProfilData }) {
  const router = useRouter();
  const { showToast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState(profil.avatar ?? "");
  const [broken, setBroken] = useState(false);
  const [busy, setBusy] = useState(false);

  const pilih = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const error = validateFoto(file);
    if (error) return showToast(error, "error");
    setBusy(true);
    try {
      const response = await profilApi.uploadAvatar(file);
      setAvatarUrl(response.data.avatar);
      setBroken(false);
      showToast(response.message ?? "Foto profil diperbarui.");
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal mengunggah foto profil.", "error");
    } finally {
      setBusy(false);
    }
  };

  const hapus = async () => {
    setBusy(true);
    try {
      const response = await profilApi.removeAvatar();
      setAvatarUrl("");
      showToast(response.message ?? "Foto profil dihapus.");
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus foto profil.", "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="overflow-hidden rounded-3xl bg-surface-lowest shadow-card">
      <div className="relative h-32 bg-linear-to-r from-brand via-primary to-brand-soft sm:h-40">
        <span className="absolute -top-10 right-10 size-48 rounded-full bg-white/10 blur-2xl" aria-hidden />
        <span className="absolute bottom-0 left-1/3 size-32 rounded-full bg-white/10 blur-2xl" aria-hidden />
      </div>
      <div className="relative z-10 flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-start sm:gap-5 sm:px-8">
        <div className="relative -mt-12 size-24 shrink-0 sm:-mt-14 sm:size-28">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            tabIndex={-1}
            aria-hidden
            className="inline-flex size-full items-center justify-center overflow-hidden rounded-3xl border-4 border-surface-lowest bg-primary font-serif text-3xl font-bold text-on-primary shadow-float"
          >
            {avatarUrl && !broken ? (
              <Image src={avatarUrl} alt={profil.nama} width={112} height={112} onError={() => setBroken(true)} className="size-full object-cover" />
            ) : (
              inisial(profil.nama)
            )}
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            aria-label="Ubah foto profil"
            className="absolute -right-1 -bottom-1 inline-flex size-9 items-center justify-center rounded-full border-2 border-surface-lowest bg-surface-lowest text-primary shadow-card transition hover:bg-surface-low focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-60"
          >
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Camera className="size-4" aria-hidden />}
          </button>
          <input ref={inputRef} type="file" accept={FOTO_ACCEPT} className="hidden" onChange={pilih} data-testid="avatar-input" />
        </div>
        <div className="min-w-0 pt-1 sm:pt-4">
          <h1 className="font-serif text-2xl leading-8 font-bold text-on-surface sm:text-3xl sm:leading-10">{profil.nama}</h1>
          <p className="text-sm text-on-surface-variant">
            @{profil.username} • tampil sebagai <strong className="text-on-surface">{profil.sapaan}</strong>
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-fixed px-3 py-1 text-xs font-semibold text-on-primary-fixed-variant">
              <ShieldCheck className="size-3.5" aria-hidden />
              {profil.peran}
            </span>
            {profil.akun && (
              <span className="inline-flex items-center rounded-full bg-secondary-container px-3 py-1 text-xs font-semibold text-secondary-text">
                {STATUS_AKUN[profil.akun.status]}
              </span>
            )}
            {avatarUrl && (
              <button
                type="button"
                onClick={hapus}
                disabled={busy}
                className="text-xs font-semibold text-on-surface-variant underline-offset-2 hover:text-error hover:underline disabled:opacity-60"
              >
                Hapus foto
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
