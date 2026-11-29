"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { unggahKtpKoreksi } from "@/lib/actions/api";
import { invalidateCache } from "@/lib/actions/cache";
import { CACHE_TAGS } from "@/lib/api/config";

export function KtpCorrectionForm({ slug, name, reason }: { slug: string; name: string; reason: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  return <section className="rounded-2xl border border-tertiary/30 bg-tertiary-container/30 p-5" aria-labelledby={`ktp-correction-${slug}`}>
    <h2 id={`ktp-correction-${slug}`} className="font-serif text-xl font-semibold text-on-surface">Perbaikan KTP diperlukan: {name}</h2>
    <p className="mt-2 text-sm text-on-surface-variant">Alasan admin: {reason}</p>
    <form className="mt-4 flex flex-col gap-3" onSubmit={async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const file = (new FormData(form).get("ktp") as File | null);
      if (!file || !file.size) { setMessage("Pilih foto KTP terlebih dahulu."); return; }
      setBusy(true); setMessage("");
      const result = await unggahKtpKoreksi(slug, file);
      if (result.ok) {
        form.reset();
        await invalidateCache([CACHE_TAGS.beranda, CACHE_TAGS.dashboard]).catch(() => undefined);
        router.refresh();
      }
      setBusy(false); setMessage(result.ok ? "KTP berhasil dikirim dan menunggu pemeriksaan admin." : result.message);
    }}>
      <label className="text-sm font-semibold text-on-surface" htmlFor={`ktp-file-${slug}`}>Foto KTP baru (JPG, PNG, WebP; maksimal 2 MB)</label>
      <input id={`ktp-file-${slug}`} name="ktp" type="file" accept="image/jpeg,image/png,image/webp" required disabled={busy} className="rounded-xl border border-outline bg-surface-lowest p-3 text-sm" />
      <button type="submit" disabled={busy} className="w-fit rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-on-primary disabled:opacity-60">{busy ? "Mengirim…" : "Kirim KTP"}</button>
      {message && <p role="status" className="text-sm text-on-surface-variant">{message}</p>}
    </form>
  </section>;
}
