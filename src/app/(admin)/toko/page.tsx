import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CirclePlus, Landmark } from "lucide-react";
import { AuthGate } from "@/components/site/auth-gate";
import { ButtonLink } from "@/components/ui/Button";
import { Eyebrow, PageHeader } from "@/components/ui/PageHeader";
import { UnduhCsvButton } from "@/components/ui/UnduhCsvButton";
import { getTokoList } from "@/lib/api/server";
import { requirePermission } from "@/lib/dal";
import { LorongDistributionCard } from "./components/LorongDistributionCard";
import { TokoManager } from "./components/TokoManager";
import { TokoStats } from "./components/TokoStats";
import { VerificationStandardCard } from "./components/VerificationStandardCard";
import { FreshOnNavigate } from "@/components/layout/FreshOnNavigate";

export const metadata: Metadata = { title: "Kelola Toko & Pengrajin" };

export default async function KelolaTokoPage({ searchParams }: PageProps<"/toko">) {
  const user = await requirePermission("toko:read");
  if (user.role === "pengrajin") {
    const slug = user.tokoSlugs[0];
    redirect(slug ? `/toko/${encodeURIComponent(slug)}` : "/beranda");
  }
  const [{ data, ringkasan }, params] = await Promise.all([getTokoList(), searchParams]);
  const rawStatus = typeof params.status === "string" ? params.status : undefined;
  const initialStatus = rawStatus === "terverifikasi" || rawStatus === "menunggu" || rawStatus === "nonaktif" ? rawStatus : undefined;

  return (
    <FreshOnNavigate>
      <TokoStats ringkasan={ringkasan} />
      <PageHeader
        eyebrow={<Eyebrow icon={<Landmark />}>Sentra Keramik Kota Malang</Eyebrow>}
        title="Kelola Toko & Pengrajin"
        description="Kelola data profil gerai UMKM, status akreditasi paguyuban, dan kontak pengrajin di lorong Dinoyo untuk memastikan keaslian karya kriya lokal."
        actions={
          <>
            <UnduhCsvButton
              namaBerkas="rekap-direktori-toko"
              baris={[
                ["Nama Toko", "Pengrajin", "WhatsApp", "Wilayah Lorong", "Alamat", "Spesialisasi", "Status", "Jumlah Produk", "Tahun Berdiri", "Koordinat"],
                ...data.map((t) => [t.nama, t.pemilik, t.whatsapp, t.wilayah, t.alamat, t.spesialisasi, t.status, t.jumlahProduk, t.tahunBerdiri, t.koordinat]),
              ]}
            />
            <AuthGate permission="toko:create">
              <ButtonLink href="/toko/tambah" size="lg">
                <CirclePlus className="size-5" aria-hidden />
                Tambah Toko Baru
              </ButtonLink>
            </AuthGate>
          </>
        }
      />
      <TokoManager initialToko={data} ringkasan={ringkasan} initialStatus={initialStatus} />
      {/* Peta sebaran gerai per lorong + standar verifikasi paguyuban. */}
      <div className="flex flex-col gap-6">
        <LorongDistributionCard toko={data} />
        <VerificationStandardCard />
      </div>
    </FreshOnNavigate>
  );
}
