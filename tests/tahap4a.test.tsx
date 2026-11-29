import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AgendaCard } from "@/app/(admin)/beranda/components/AgendaCard";
import { TokoTable } from "@/app/(admin)/toko/components/TokoTable";
import { NarrativeSection } from "@/app/(admin)/toko/components/form/NarrativeSection";
import { RegisterForm } from "@/app/(auth)/daftar/components/RegisterForm";
import { metadata as loginMetadata } from "@/app/(auth)/login/page";
import { Toggle } from "@/components/ui/Toggle";
import { ToastProvider } from "@/context/ToastContext";
import { UserAuthProvider } from "@/lib/user-auth";
import type { AdminUser, Toko } from "@/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/toko",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

const adminUser: AdminUser = {
  id: 1,
  nama: "Admin Paguyuban",
  sapaan: "Admin",
  email: "admin@dinoyo.id",
  peran: "Admin Paguyuban",
  role: "admin",
  izin: ["toko:read", "toko:update", "toko:delete"],
  tokoSlugs: [],
};

describe("Tahap 4A Frontend: UI, Accessibility & Copy Polish", () => {
  it("sets aria-label={label} on Toggle switch button", () => {
    render(<Toggle label="Tampilkan di Direktori" checked={true} onChange={vi.fn()} />);
    const toggleBtn = screen.getByRole("switch", { name: "Tampilkan di Direktori" });
    expect(toggleBtn.getAttribute("aria-label")).toBe("Tampilkan di Direktori");
  });

  it("shows required * indicator on Foto KTP and prevents overflow on RegisterForm", () => {
    const { container } = render(
      <ToastProvider>
        <RegisterForm />
      </ToastProvider>,
    );

    const fileInput = container.querySelector("input[type='file']") as HTMLInputElement;
    expect(fileInput).toBeTruthy();
    expect(fileInput.required).toBe(true);
    expect(fileInput.className).toContain("w-full");
    expect(fileInput.className).toContain("min-w-0");

    const ktpLabel = fileInput.closest("label");
    expect(ktpLabel?.textContent).toContain("Foto KTP");
    expect(ktpLabel?.textContent).toContain("*");
  });

  it("renders clean empty notice in AgendaCard when agenda is empty", () => {
    render(<AgendaCard agenda={[]} />);
    expect(screen.getByText("Belum ada agenda paguyuban mendatang.")).toBeTruthy();
  });

  it("fixes glasir copy typo, LoginPage title, and TokoTable edit link aria-label", () => {
    expect(loginMetadata.title).toBe("Masuk Panel");

    const { container } = render(<NarrativeSection value="" onChange={vi.fn()} />);
    expect(container.textContent).toContain("glasir");
    expect(container.textContent).not.toContain("glirir");

    const sampleToko: Toko = {
      id: 1,
      slug: "sari-asih",
      nama: "Toko Keramik Sari Asih",
      nib: "91200049281",
      keterangan: "Aktif sejak 1998",
      pemilik: "Pak Bambang Irawan",
      whatsapp: "6281233419081",
      lokasiGang: "Gg. IX No. 12",
      wilayah: "Jl. MT Haryono Gg. IX (Sentra Pembakaran Putar)",
      alamat: "Jl. MT Haryono Gg. IX No. 42B",
      koordinat: "-7.9421, 112.6087",
      spesialisasi: "Semi-Porselen",
      kategori: ["Semi-Porselen"],
      jumlahProduk: 5,
      tahunBerdiri: 1962,
      deskripsi: "Keramik Dinoyo",
      jamBuka: "09.00 - 17.00",
      status: "terverifikasi",
      foto: "/images/toko-sari-asih.jpg",
      aktifPublik: true,
      akreditasi: true,
      diperbarui: "2026-11-29T08:00:00Z",
    };

    render(
      <UserAuthProvider user={adminUser}>
        <TokoTable
          rows={[sampleToko]}
          selected={new Set()}
          onToggleRow={vi.fn()}
          onToggleAll={vi.fn()}
          onDelete={vi.fn()}
        />
      </UserAuthProvider>,
    );

    const editLinks = screen.getAllByRole("link", { name: "Kelola Toko Keramik Sari Asih" });
    expect(editLinks.length).toBeGreaterThan(0);
    expect(editLinks[0].getAttribute("href")).toBe("/toko/sari-asih");
  });
});
