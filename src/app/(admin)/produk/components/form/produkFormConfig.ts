import { BAHAN_PRODUK_PATTERN, NAMA_PRODUK_PATTERN } from "@/lib/validation/text";
import type { ProdukFormValues, StatusProduk } from "@/types";

export type ProdukFormErrors = Partial<Record<keyof ProdukFormValues, string>>;

export const STATUS_PRODUK_OPTIONS: { value: StatusProduk; label: string; hint: string }[] = [
  { value: "tersedia", label: "Tersedia", hint: "Siap dibeli di galeri" },
  { value: "preorder", label: "Pre-order", hint: "Dibuat sesuai pesanan" },
  { value: "habis", label: "Stok Habis", hint: "Tetap tampil di katalog" },
];

export const TEKNIK_LAINNYA = "__lainnya__";

const PRESET_TEKNIK_OPTIONS = [
  { value: "Putar Tangan", label: "Putar Tangan", description: "Dibentuk di atas meja putar (perbot)" },
  { value: "Hand Built Coiling", label: "Hand Built Coiling", description: "Pilinan tanah liat disusun melingkar" },
  { value: "Cetak Tuang (Slip Casting)", label: "Cetak Tuang (Slip Casting)", description: "Tanah cair dituang ke cetakan gips" },
  { value: "Cetak Tekan (Press Mold)", label: "Cetak Tekan (Press Mold)", description: "Lempeng tanah ditekan ke cetakan" },
  { value: "Cetak Padat & Ukir Tangan", label: "Cetak Padat & Ukir Tangan", description: "Dicetak lalu diukir manual" },
  { value: "Pinching", label: "Pinching", description: "Dipijit dari bola tanah liat" },
  { value: "Slab Building", label: "Slab Building", description: "Lembaran tanah dipotong & disambung" },
  { value: "Ukir Manual", label: "Ukir Manual", description: "Relief/ukiran langsung pada badan keramik" },
  { value: "Lukis Tangan Halus", label: "Lukis Tangan Halus", description: "Motif dilukis tangan sebelum dibakar" },
  { value: "Glasir Celup", label: "Glasir Celup", description: "Pewarnaan dengan mencelup ke glasir" },
];
const PRESET_TEKNIK_SET = new Set(PRESET_TEKNIK_OPTIONS.map((item) => item.value));

/**
 * Pilihan teknik pembuatan untuk dropdown Select shadcn: daftar preset paguyuban ditambah "Lainnya"
 * agar studio bisa menuliskan teknik khusus (3–80 karakter).
 */
export const TEKNIK_OPTIONS = [
  ...PRESET_TEKNIK_OPTIONS,
  { value: TEKNIK_LAINNYA, label: "Lainnya", description: "Tulis teknik pembuatan khusus studio Anda" },
];

export function isPresetTeknik(value: string): boolean {
  return PRESET_TEKNIK_SET.has(value);
}

export function validateTeknik(raw: string): string | undefined {
  const teknik = raw.trim();
  if (!teknik || teknik === TEKNIK_LAINNYA) return "Pilih atau tulis teknik pembuatan.";
  if (teknik.length < 3) return "Teknik pembuatan minimal 3 karakter.";
  if (teknik.length > 80) return "Teknik pembuatan maksimal 80 karakter.";
  if (!BAHAN_PRODUK_PATTERN.test(teknik)) return "Teknik pembuatan hanya boleh berisi huruf, angka, spasi, dan tanda baca sederhana.";
  return undefined;
}

export const BAHAN_LAINNYA = "__lainnya__";

const PRESET_BAHAN_OPTIONS = [
  { value: "High-fired Stoneware", label: "High-fired Stoneware", description: "Keramik bakar suhu tinggi, padat & tahan lama" },
  { value: "Earthenware Granular", label: "Earthenware Granular", description: "Tanah liat bertekstur alami untuk gerabah" },
  { value: "Semi-Porselen", label: "Semi-Porselen", description: "Campuran porselen & tanah liat lokal Dinoyo" },
  { value: "Porselen Halus", label: "Porselen Halus", description: "Putih halus, ringan, dan tahan panas" },
  { value: "Terakota Lokal", label: "Terakota Lokal", description: "Tanah liat merah bakar rendah khas Malang" },
];
const PRESET_BAHAN_SET = new Set(PRESET_BAHAN_OPTIONS.map((item) => item.value));

export const BAHAN_OPTIONS = [
  ...PRESET_BAHAN_OPTIONS,
  { value: BAHAN_LAINNYA, label: "Lainnya", description: "Tulis bahan khusus studio Anda" },
];

export function isPresetBahan(value: string): boolean {
  return PRESET_BAHAN_SET.has(value);
}

export function validateBahan(raw: string): string | undefined {
  const bahan = raw.trim();
  if (!bahan || bahan === BAHAN_LAINNYA) return "Pilih atau tulis bahan.";
  if (bahan.length < 3) return "Bahan minimal 3 karakter.";
  if (bahan.length > 80) return "Bahan maksimal 80 karakter.";
  if (!BAHAN_PRODUK_PATTERN.test(bahan)) return "Bahan hanya boleh berisi huruf, angka, spasi, dan tanda baca sederhana.";
  return undefined;
}

export const LABEL_SARAN = ["", "Best Seller", "Edisi Terbatas", "Karya Maestro", "Baru"];

/** Label kolom untuk ringkasan error di atas formulir. */
export const LABEL_KOLOM: Record<keyof ProdukFormValues, string> = {
  tokoSlug: "Toko pemilik",
  nama: "Nama produk",
  kategori: "Kategori",
  teknik: "Teknik pembuatan",
  bahan: "Bahan",
  harga: "Harga jual",
  catatanHarga: "Catatan harga",
  status: "Status stok",
  stok: "Jumlah stok",
  lokasiStok: "Lokasi stok",
  badge: "Label etalase",
};

export function emptyProdukForm(tokoSlug: string, kategori: string): ProdukFormValues {
  return {
    tokoSlug,
    nama: "",
    kategori,
    teknik: "",
    bahan: "",
    harga: 0,
    catatanHarga: "",
    status: "tersedia",
    stok: 0,
    lokasiStok: "",
    badge: "",
  };
}

/** Aturan sama dengan `produkSchema` di backend — di sini untuk umpan balik langsung per kolom. */
export function validateProdukForm(values: ProdukFormValues): ProdukFormErrors {
  const errors: ProdukFormErrors = {};
  const nama = values.nama.trim();
  const lokasi = values.lokasiStok.trim();

  if (!values.tokoSlug) errors.tokoSlug = "Pilih toko pemilik produk.";

  if (!nama) errors.nama = "Nama produk wajib diisi.";
  else if (nama.length < 3) errors.nama = "Nama produk minimal 3 karakter.";
  else if (nama.length > 120) errors.nama = "Nama produk maksimal 120 karakter.";
  else if (/\d/.test(nama)) errors.nama = "Nama produk tidak boleh mengandung angka.";
  else if (!NAMA_PRODUK_PATTERN.test(nama)) errors.nama = "Hanya huruf, spasi, dan tanda baca sederhana (. , - & ( ) / ').";

  if (!values.kategori) errors.kategori = "Pilih kategori produk.";
  const teknikError = validateTeknik(values.teknik);
  if (teknikError) errors.teknik = teknikError;

  const bahanError = validateBahan(values.bahan);
  if (bahanError) errors.bahan = bahanError;

  if (!values.harga) errors.harga = "Harga jual wajib diisi.";
  else if (!Number.isInteger(values.harga) || values.harga < 1000) errors.harga = "Harga minimal Rp 1.000.";
  else if (values.harga > 100_000_000) errors.harga = "Harga maksimal Rp 100.000.000.";

  if (!Number.isInteger(values.stok) || values.stok < 0) errors.stok = "Stok harus bilangan bulat 0 atau lebih.";
  else if (values.stok > 100_000) errors.stok = "Stok maksimal 100.000.";
  else if (values.status === "tersedia" && values.stok === 0) errors.stok = "Isi jumlah stok, atau ubah status menjadi Pre-order/Habis.";

  if (lokasi.length > 80) errors.lokasiStok = "Lokasi stok maksimal 80 karakter.";

  if (values.catatanHarga.length > 80) errors.catatanHarga = "Catatan harga maksimal 80 karakter.";
  return errors;
}
