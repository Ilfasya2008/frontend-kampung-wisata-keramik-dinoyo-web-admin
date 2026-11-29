import type { Metadata } from "next";
import { getDashboard } from "@/lib/api/server";
import { requirePermission } from "@/lib/dal";
import { DashboardGreeting } from "./components/DashboardGreeting";
import { KpiGrid } from "./components/KpiGrid";
import { QuickActions } from "./components/QuickActions";
import { RecentActivityCard } from "./components/RecentActivityCard";
import { VerificationPanel } from "./components/VerificationPanel";
import { WhatsappTrafficCard } from "./components/WhatsappTrafficCard";
import { FreshOnNavigate } from "@/components/layout/FreshOnNavigate";

export const metadata: Metadata = { title: "Dashboard" };

/**
 * Server Component: data diambil langsung di server dari Express (dengan cache),
 * lalu diteruskan ke setiap komponen lewat props.
 */
export default async function DashboardPage() {
  await requirePermission("dashboard:read");
  const { admin, tanggal, statistik, verifikasi, whatsapp, aktivitas } = await getDashboard();

  return (
    <FreshOnNavigate>
      <DashboardGreeting admin={admin} tanggal={tanggal} />
      <KpiGrid statistik={statistik} />
      {/* Antrean verifikasi toko di kiri, analitik trafik kontak WhatsApp langsung di kanan */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <VerificationPanel
          className="xl:col-span-7"
          pengajuan={verifikasi.pengajuan}
          tokoMenunggu={verifikasi.tokoMenunggu ?? 0}
          terakhirDisetujui={verifikasi.terakhirDisetujui}
          totalPendaftar={verifikasi.totalPendaftarTahunIni}
        />
        <div className="flex flex-col gap-5 xl:col-span-5">
          <WhatsappTrafficCard whatsapp={whatsapp} />
        </div>
      </div>
      {/* Linimasa aktivitas terbaru dari tabel audit_log */}
      <RecentActivityCard aktivitas={aktivitas} />
      <QuickActions />
    </FreshOnNavigate>
  );
}
