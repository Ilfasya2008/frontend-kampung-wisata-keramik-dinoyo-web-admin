import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { ProdukTerbaruCard } from "@/app/(admin)/beranda/components/ProdukTerbaruCard";
import { EditProdukModal } from "@/app/(admin)/produk/components/EditProdukModal";
import { ProdukForm } from "@/app/(admin)/produk/components/form/ProdukForm";
import {
  BAHAN_LAINNYA,
  emptyProdukForm,
  isPresetBahan,
  isPresetTeknik,
  TEKNIK_LAINNYA,
  validateBahan,
  validateProdukForm,
} from "@/app/(admin)/produk/components/form/produkFormConfig";
import { ToastProvider } from "@/context/ToastContext";
import type { Produk, ProdukFormValues } from "@/types";

vi.mock("next/navigation", () => ({
  usePathname: () => "/produk/tambah",
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("@/lib/actions/cache", () => ({
  invalidateCache: vi.fn(),
}));

beforeAll(() => {
  Element.prototype.hasPointerCapture ??= () => false;
  Element.prototype.setPointerCapture ??= () => undefined;
  Element.prototype.releasePointerCapture ??= () => undefined;
  Element.prototype.scrollIntoView ??= () => undefined;
});

const baseValidValues = (): ProdukFormValues => ({
  ...emptyProdukForm("keramik-sari", "Vas Bunga & Guci"),
  nama: "Vas Raku Klasik",
  teknik: "Pembakaran Raku",
  bahan: "High-fired Stoneware",
  harga: 85_000,
  status: "tersedia",
  stok: 5,
  lokasiStok: "",
});

const sampleProduk = (overrides: Partial<Produk> = {}): Produk => ({
  id: 11,
  nama: "Vas Raku Klasik",
  sku: "DNY-VAS-011",
  tokoSlug: "keramik-sari",
  teknik: "Pembakaran Raku",
  foto: "/images/sampul-galeri.jpg",
  toko: { nama: "Keramik Sari", inisial: "KS", pengrajin: "Ibu Sari" },
  kategori: "Vas Bunga & Guci",
  bahan: "High-fired Stoneware",
  harga: 85_000,
  catatanHarga: "",
  status: "tersedia",
  stokLabel: "Tersedia (5 pcs)",
  lokasiStok: "",
  aktifPublik: true,
  ...overrides,
});

describe("validateProdukForm & produkFormConfig", () => {
  it("accepts custom teknik/bahan and empty lokasiStok while rejecting sentinel/short/invalid values", () => {
    expect(isPresetTeknik("Putar Tangan")).toBe(true);
    expect(isPresetTeknik("Pembakaran Raku")).toBe(false);
    expect(isPresetTeknik(TEKNIK_LAINNYA)).toBe(false);

    expect(isPresetBahan("High-fired Stoneware")).toBe(true);
    expect(isPresetBahan("Tanah Liat Putih Kasongan")).toBe(false);
    expect(isPresetBahan(BAHAN_LAINNYA)).toBe(false);

    expect(validateProdukForm(baseValidValues())).toEqual({});
    expect(validateProdukForm({ ...baseValidValues(), teknik: "Putar Tangan", bahan: "Tanah Liat Putih Kasongan", lokasiStok: "Rak A" })).toEqual({});

    expect(validateProdukForm({ ...baseValidValues(), teknik: "" }).teknik).toBe("Pilih atau tulis teknik pembuatan.");
    expect(validateProdukForm({ ...baseValidValues(), teknik: TEKNIK_LAINNYA }).teknik).toBe("Pilih atau tulis teknik pembuatan.");
    expect(validateProdukForm({ ...baseValidValues(), teknik: "ab" }).teknik).toBe("Teknik pembuatan minimal 3 karakter.");
    expect(validateProdukForm({ ...baseValidValues(), teknik: "<script>" }).teknik).toBe(
      "Teknik pembuatan hanya boleh berisi huruf, angka, spasi, dan tanda baca sederhana.",
    );

    expect(validateBahan("Semi-Porselen")).toBeUndefined();
    expect(validateBahan("Stoneware Hitam")).toBeUndefined();
    expect(validateProdukForm({ ...baseValidValues(), bahan: "" }).bahan).toBe("Pilih atau tulis bahan.");
    expect(validateProdukForm({ ...baseValidValues(), bahan: BAHAN_LAINNYA }).bahan).toBe("Pilih atau tulis bahan.");
    expect(validateProdukForm({ ...baseValidValues(), bahan: "ab" }).bahan).toBe("Bahan minimal 3 karakter.");
    expect(validateProdukForm({ ...baseValidValues(), bahan: "x".repeat(81) }).bahan).toBe("Bahan maksimal 80 karakter.");
    expect(validateProdukForm({ ...baseValidValues(), bahan: "<script>" }).bahan).toBe(
      "Bahan hanya boleh berisi huruf, angka, spasi, dan tanda baca sederhana.",
    );

    expect(validateProdukForm({ ...baseValidValues(), lokasiStok: "x".repeat(81) }).lokasiStok).toBe(
      "Lokasi stok maksimal 80 karakter.",
    );
  });
});

describe("ProdukForm custom teknik, custom bahan & optional lokasiStok", () => {
  it("renders optional Lokasi Stok, shows custom teknik and bahan inputs when Lainnya is selected, and switches back to preset", async () => {
    const user = userEvent.setup();
    render(
      <ToastProvider>
        <ProdukForm
          toko={[{ slug: "keramik-sari", nama: "Keramik Sari", lokasiGang: "Gg. IX" }]}
          kategori={["Vas Bunga & Guci"]}
          hargaPasar={[]}
        />
      </ToastProvider>,
    );

    const lokasiInput = screen.getByLabelText("Lokasi Stok (opsional)") as HTMLInputElement;
    expect(lokasiInput.required).toBe(false);
    expect(screen.getByText("Stok")).toBeTruthy();
    expect(screen.queryByText("Stok & lokasi")).toBeNull();
    expect(screen.queryByLabelText(/Teknik Pembuatan Lainnya/i)).toBeNull();
    expect(screen.queryByLabelText(/Bahan Lainnya/i)).toBeNull();

    const teknikTrigger = screen.getByRole("combobox", { name: /Teknik Pembuatan/i });
    await user.click(teknikTrigger);
    await user.click(await screen.findByRole("option", { name: /Lainnya/i }));

    const customTeknikInput = screen.getByLabelText(/Teknik Pembuatan Lainnya/i) as HTMLInputElement;
    expect(customTeknikInput.required).toBe(true);
    await user.type(customTeknikInput, "Pembakaran Raku");
    expect(customTeknikInput.value).toBe("Pembakaran Raku");

    const bahanTrigger = screen.getByRole("combobox", { name: /^Bahan/i });
    await user.click(bahanTrigger);
    await user.click(await screen.findByRole("option", { name: /Lainnya/i }));

    const customBahanInput = screen.getByLabelText(/Bahan Lainnya/i) as HTMLInputElement;
    expect(customBahanInput.required).toBe(true);
    await user.type(customBahanInput, "Tanah Liat Putih Kasongan");
    expect(customBahanInput.value).toBe("Tanah Liat Putih Kasongan");

    await user.click(bahanTrigger);
    await user.click(await screen.findByRole("option", { name: /Terakota Lokal/i }));
    expect(screen.queryByLabelText(/Bahan Lainnya/i)).toBeNull();
  });
});

describe("EditProdukModal & ProdukTerbaruCard", () => {
  it("initializes custom teknik and bahan in EditProdukModal for non-preset values and validates min length", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(
      <EditProdukModal
        produk={sampleProduk({ teknik: "Pembakaran Raku", bahan: "Stoneware Hitam" })}
        open={true}
        kategoriList={["Vas Bunga & Guci"]}
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );

    const customTeknikInput = screen.getByLabelText(/Teknik Pembuatan Lainnya/i) as HTMLInputElement;
    const customBahanInput = screen.getByLabelText(/Bahan Lainnya/i) as HTMLInputElement;
    expect(customTeknikInput.value).toBe("Pembakaran Raku");
    expect(customBahanInput.value).toBe("Stoneware Hitam");

    await user.clear(customTeknikInput);
    await user.type(customTeknikInput, "ab");
    await user.clear(customBahanInput);
    await user.type(customBahanInput, "xy");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText("Teknik pembuatan minimal 3 karakter.")).toBeTruthy();
    expect(screen.getByText("Bahan minimal 3 karakter.")).toBeTruthy();

    await user.clear(customTeknikInput);
    await user.type(customTeknikInput, "Glasir Abu Jerami");
    await user.clear(customBahanInput);
    await user.type(customBahanInput, "Tanah Liat Putih Kasongan");
    await user.click(screen.getByRole("button", { name: "Simpan Perubahan" }));
    expect(onSave).toHaveBeenCalledWith(
      11,
      expect.objectContaining({ teknik: "Glasir Abu Jerami", bahan: "Tanah Liat Putih Kasongan" }),
    );
  });

  it("omits dangling bullet separator in ProdukTerbaruCard when lokasiStok is empty", () => {
    const { rerender } = render(<ProdukTerbaruCard produk={[sampleProduk({ lokasiStok: "" })]} />);
    expect(screen.getByText("Tersedia (5 pcs)")).toBeTruthy();
    expect(screen.queryByText(/Tersedia \(5 pcs\) •/)).toBeNull();

    rerender(<ProdukTerbaruCard produk={[sampleProduk({ lokasiStok: "Rak A-12" })]} />);
    expect(screen.getByText("Tersedia (5 pcs) • Rak A-12")).toBeTruthy();
  });
});
