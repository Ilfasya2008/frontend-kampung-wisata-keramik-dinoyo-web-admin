import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AkunStatusDialog } from "@/app/(admin)/akun/components/AkunStatusDialog";
import { VerificationPanel } from "@/app/(admin)/dashboard/components/VerificationPanel";
import { VerificationStandardCard } from "@/app/(admin)/toko/components/VerificationStandardCard";
import { EMPTY_TOKO_FORM, toFormValues } from "@/app/(admin)/toko/components/form/formConfig";
import { StatusSection } from "@/app/(admin)/toko/components/form/StatusSection";
import { ToastProvider } from "@/context/ToastContext";
import { UserAuthProvider } from "@/lib/user-auth";
import type { AdminUser, Akun, Toko, TokoFormValues } from "@/types";

const dal = vi.hoisted(() => ({ getSessionToken: vi.fn(), authFetch: vi.fn() }));
vi.mock("@/lib/dal", () => dal);

const { GET: getAkunKtp } = await import("@/app/api/akun/[id]/foto-ktp/route");

beforeEach(() => {
  dal.getSessionToken.mockReset();
  dal.authFetch.mockReset();
});

const adminUser: AdminUser = {
  id: 1,
  nama: "Admin Paguyuban",
  sapaan: "Admin",
  email: "admin@dinoyo.id",
  peran: "Admin Paguyuban",
  role: "admin",
  izin: ["toko:read", "toko:update", "akun:read", "akun:update"],
  tokoSlugs: [],
};

const baseFormValues: TokoFormValues = {
  nama: "Studio Dinoyo",
  pemilik: "Ibu Sari",
  tahunBerdiri: 2015,
  kategori: ["Gerabah"],
  deskripsi: "Studio kriya keramik tradisional di Kampung Wisata Dinoyo.",
  wilayah: "Koridor Jl. MT Haryono (Depan)",
  alamat: "Jl. MT Haryono No. 10",
  koordinat: "-7.9421, 112.6087",
  whatsapp: "+62 812-3341-9081",
  jamBuka: "09.00 - 17.00",
  fasilitas: [],
  aktifPublik: false,
  akreditasi: false,
  status: "menunggu",
};

describe("Tahap 1 P0-2: StatusSection public visibility gate", () => {
  it("disables Aktif di Direktori Publik when status !== terverifikasi and enables when terverifikasi", () => {
    const updateField = vi.fn();
    const { rerender } = render(
      <UserAuthProvider user={adminUser}>
        <StatusSection values={{ ...baseFormValues, status: "menunggu", aktifPublik: false }} updateField={updateField} />
      </UserAuthProvider>,
    );

    const publicSwitch = screen.getByRole("switch", { name: /aktif di direktori publik/i });
    expect((publicSwitch as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("Tersedia setelah toko berstatus Terverifikasi oleh Paguyuban")).toBeTruthy();

    rerender(
      <UserAuthProvider user={adminUser}>
        <StatusSection values={{ ...baseFormValues, status: "terverifikasi", aktifPublik: true }} updateField={updateField} />
      </UserAuthProvider>,
    );

    const verifiedSwitch = screen.getByRole("switch", { name: /aktif di direktori publik/i });
    expect((verifiedSwitch as HTMLButtonElement).disabled).toBe(false);
    expect(screen.getByText("Toko dapat ditemukan oleh wisatawan di peta & pencarian")).toBeTruthy();
  });

  it("forces unchecked & disabled toggles when status === menunggu even if incoming aktifPublik/akreditasi are true, and defaults EMPTY_TOKO_FORM.aktifPublik to false", () => {
    expect(EMPTY_TOKO_FORM.aktifPublik).toBe(false);

    const incomingUnverifiedToko: Toko = {
      id: 99,
      slug: "studio-dinoyo",
      nama: "Studio Dinoyo",
      nib: "1234567890",
      keterangan: "",
      pemilik: "Ibu Sari",
      whatsapp: "081233419081",
      lokasiGang: "Gg. IX",
      wilayah: "Koridor Jl. MT Haryono (Depan)",
      alamat: "Jl. MT Haryono No. 10",
      koordinat: "-7.9421, 112.6087",
      spesialisasi: "Gerabah",
      kategori: ["Gerabah"],
      jumlahProduk: 0,
      tahunBerdiri: 2015,
      deskripsi: "Studio kriya keramik tradisional di Kampung Wisata Dinoyo.",
      jamBuka: "09.00 - 17.00",
      status: "menunggu",
      foto: "/images/sampul-galeri.jpg",
      aktifPublik: true,
      akreditasi: true,
      diperbarui: "2026-11-29T00:00:00.000Z",
    };

    const converted = toFormValues(incomingUnverifiedToko);
    expect(converted.aktifPublik).toBe(false);
    expect(converted.akreditasi).toBe(false);

    render(
      <UserAuthProvider user={adminUser}>
        <StatusSection
          values={{ ...baseFormValues, status: "menunggu", aktifPublik: true, akreditasi: true }}
          updateField={vi.fn()}
        />
      </UserAuthProvider>,
    );

    const publicSwitch = screen.getByRole("switch", { name: /aktif di direktori publik/i }) as HTMLButtonElement;
    expect(publicSwitch.getAttribute("aria-checked")).toBe("false");
    expect(publicSwitch.disabled).toBe(true);

    const akreditasiSwitch = screen.getByRole("switch", { name: /akreditasi paguyuban terverifikasi/i }) as HTMLButtonElement;
    expect(akreditasiSwitch.getAttribute("aria-checked")).toBe("false");
    expect(akreditasiSwitch.disabled).toBe(true);
  });
});

describe("Tahap 1 P0-4: VerificationStandardCard curation criteria modal", () => {
  it("opens modal displaying official Dinoyo curation criteria on click", async () => {
    render(<VerificationStandardCard />);

    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /kriteria kurasi dinoyo/i }));

    expect(screen.getByRole("dialog")).toBeTruthy();
    expect(screen.getByText("Kriteria Kurasi Paguyuban Dinoyo")).toBeTruthy();
    expect(screen.getByText("Legalitas & Identitas Pengrajin")).toBeTruthy();
    expect(screen.getByText("Keaslian Karya & Proses Produksi Dinoyo")).toBeTruthy();
    expect(screen.getByText("Kelengkapan Etalase & Kesiapan Kunjungan Studio")).toBeTruthy();
  });
});

describe("Tahap 1 P0-1: AkunStatusDialog KTP preview & /api/akun/[id]/foto-ktp route", () => {
  const baseAkun: Akun = {
    id: 17,
    nama: "Siti Pengrajin",
    inisial: "SP",
    nik: "3573010101920001",
    hasFotoKtp: true,
    email: "siti@dinoyo.id",
    toko: "Kriya Siti",
    lokasi: "Gang XI",
    peran: "Pemilik Toko",
    whatsapp: "081234567890",
    status: "menunggu",
    terakhirAktif: "Belum pernah login",
    tone: "neutral",
  };

  it("renders KTP image and NIK when hasFotoKtp is true, with retry on load error", async () => {
    const noop = () => undefined;
    render(<AkunStatusDialog akun={baseAkun} isSaving={false} onSave={noop} onClose={noop} />);

    expect(screen.getByText("NIK: 3573010101920001")).toBeTruthy();
    const img = screen.getByAltText("KTP Siti Pengrajin");
    expect(img.getAttribute("src")).toContain("/api/akun/17/foto-ktp");

    fireEvent.error(img);
    expect(screen.getByRole("alert").textContent).toMatch(/gagal dimuat/i);

    await userEvent.click(screen.getByRole("button", { name: /coba lagi/i }));
    expect(screen.getByAltText("KTP Siti Pengrajin").getAttribute("src")).toContain("v=1");
  });

  it("validates integer id, checks session early, and forwards private headers on /api/akun/[id]/foto-ktp", async () => {
    const req = new Request("http://localhost/api/akun/17/foto-ktp");

    const badId = await getAkunKtp(req, { params: Promise.resolve({ id: "0" }) });
    expect(badId.status).toBe(400);
    expect(dal.getSessionToken).not.toHaveBeenCalled();

    dal.getSessionToken.mockResolvedValueOnce(undefined);
    const unauth = await getAkunKtp(req, { params: Promise.resolve({ id: "17" }) });
    expect(unauth.status).toBe(401);
    expect(dal.authFetch).not.toHaveBeenCalled();

    dal.getSessionToken.mockResolvedValueOnce("tok");
    dal.authFetch.mockResolvedValueOnce(new Response("img", { status: 200, headers: { "content-type": "image/jpeg" } }));
    const ok = await getAkunKtp(req, { params: Promise.resolve({ id: "17" }) });
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("private, no-store");
    expect(ok.headers.get("x-content-type-options")).toBe("nosniff");
  });

  it("shows actionable link to /toko?status=menunggu on VerificationPanel when pengajuan is empty but tokoMenunggu > 0", () => {
    render(
      <ToastProvider>
        <VerificationPanel
          pengajuan={[]}
          tokoMenunggu={3}
          terakhirDisetujui={{ nama: "Belum ada", catatan: "-" }}
          totalPendaftar={5}
        />
      </ToastProvider>,
    );

    expect(screen.getByText("3 toko berstatus Menunggu Review di Kelola Toko")).toBeTruthy();
    const link = screen.getByRole("link", { name: /tinjau toko menunggu/i });
    expect(link.getAttribute("href")).toBe("/toko?status=menunggu");
  });
});
