import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ProfilHero } from "@/app/(admin)/profil/components/ProfilHero";
import { ToastProvider } from "@/context/ToastContext";
import { profilApi } from "@/lib/api/client";
import type { ProfilData } from "@/types";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));
vi.mock("@/lib/api/client", () => ({
  profilApi: { uploadAvatar: vi.fn(), removeAvatar: vi.fn() },
}));

const profil = {
  nama: "Sari Asih",
  sapaan: "Bu Sari",
  email: "sari@example.com",
  username: "sari",
  peran: "Pengrajin",
  role: "pengrajin",
  avatar: null,
  akun: null,
  toko: [],
  statistik: { jumlahToko: 1, jumlahProduk: 2, totalAktivitas: 3, jumlahSesi: 4 },
} as unknown as ProfilData;

const renderHero = () => render(<ProfilHero profil={profil} />, { wrapper: ToastProvider });

describe("ProfilHero", () => {
  beforeEach(() => vi.clearAllMocks());

  it("tanpa kartu statistik, konten berada di atas banner", () => {
    const { container } = renderHero();
    for (const label of ["Toko dikelola", "Produk di katalog", "Aktivitas tercatat", "Perangkat aktif"]) expect(screen.queryByText(label)).toBeNull();
    const wrapper = container.querySelector("h1")!.closest("div.relative");
    expect(wrapper?.className).toContain("relative");
    expect(wrapper?.className).toContain("z-10");
  });

  it("unggah foto menampilkan gambar, lalu Hapus foto memanggil removeAvatar", async () => {
    const url = "https://blob.example/avatar.webp";
    vi.mocked(profilApi.uploadAvatar).mockResolvedValue({ data: { avatar: url }, message: "ok" } as never);
    vi.mocked(profilApi.removeAvatar).mockResolvedValue({ data: { avatar: null }, message: "dihapus" } as never);
    renderHero();

    const berkas = new File([new Uint8Array(2048)], "a.png", { type: "image/png" });
    await userEvent.upload(screen.getByTestId("avatar-input"), berkas);
    expect(profilApi.uploadAvatar).toHaveBeenCalledWith(berkas);
    expect((await screen.findByAltText("Sari Asih")).getAttribute("src")).toBe(url);

    await userEvent.click(screen.getByRole("button", { name: "Hapus foto" }));
    expect(profilApi.removeAvatar).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByAltText("Sari Asih")).toBeNull());
  });
});
