"use client";

import { LayoutGrid, Plus, Rows3, Store } from "lucide-react";
import { useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ChipGroup } from "@/components/ui/ChipGroup";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { FilterSelect } from "@/components/ui/FilterSelect";
import { Pagination } from "@/components/ui/Pagination";
import { SearchInput } from "@/components/ui/SearchInput";
import { useToast } from "@/context/ToastContext";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { usePagination } from "@/hooks/usePagination";
import { invalidateCache } from "@/lib/actions/cache";
import { produkApi } from "@/lib/api/client";
import { CACHE_TAGS } from "@/lib/api/config";
import { cn } from "@/lib/utils";
import type { KategoriProduk, Produk } from "@/types";
import { ProdukGrid } from "./ProdukGrid";
import { ProdukTable } from "./ProdukTable";
import { EditProdukModal } from "./EditProdukModal";

type ViewMode = "list" | "grid";
const PAGE_SIZE = 8;

interface ProdukManagerProps {
  initialProduk: Produk[];
  kategori: KategoriProduk[];
  totalKoleksi: number;
  /** Tampilan pengrajin: filter toko hilang bila hanya satu toko, teks disesuaikan. */
  modePengrajin?: boolean;
}

export function ProdukManager({ initialProduk, kategori, totalKoleksi, modePengrajin = false }: ProdukManagerProps) {
  const { showToast } = useToast();
  const [produkList, setProdukList] = useState(initialProduk);
  const [keyword, setKeyword] = useState("");
  const [toko, setToko] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState("");
  const [view, setView] = useState<ViewMode>("list");
  const [deleteTarget, setDeleteTarget] = useState<Produk | null>(null);
  const [editingProduk, setEditingProduk] = useState<Produk | null>(null);
  const [isDeleting, setDeleting] = useState(false);
  const [visibilityBusy, setVisibilityBusy] = useState<number | null>(null);

  const handleVisibility = async (produk: Produk) => {
    setVisibilityBusy(produk.id);
    try {
      const updated = await produkApi.setPublic(produk.id, !produk.aktifPublik);
      setProdukList((current) => current.map((item) => item.id === updated.id ? updated : item));
      showToast(updated.aktifPublik ? "Produk tampil di katalog publik." : "Produk disembunyikan dari katalog publik.");
      await invalidateCache([CACHE_TAGS.produk]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Gagal mengubah visibilitas produk", "error");
    } finally {
      setVisibilityBusy(null);
    }
  };

  const debouncedKeyword = useDebouncedValue(keyword).trim().toLowerCase();

  const tokoOptions = useMemo(() => {
    const names = [...new Set(initialProduk.map((produk) => produk.toko.nama))];
    return [{ value: "", label: "Semua Toko Pengrajin" }, ...names.map((name) => ({ value: name, label: name }))];
  }, [initialProduk]);

  // Jumlah per kategori dihitung dari daftar yang sedang dimuat (ikut berkurang saat produk dihapus);
  // kategori tanpa produk tidak ditampilkan sebagai chip agar tidak membingungkan.
  const kategoriChips = useMemo(() => {
    const jumlah = new Map<string, number>();
    for (const produk of produkList) jumlah.set(produk.kategori, (jumlah.get(produk.kategori) ?? 0) + 1);
    return [
      { value: "", label: `Semua Kategori (${produkList.length})` },
      ...kategori.filter((item) => jumlah.has(item.nama)).map((item) => ({ value: item.nama, label: `${item.nama} (${jumlah.get(item.nama)})` })),
    ];
  }, [kategori, produkList]);
  const tampilFilterToko = tokoOptions.length > 2;

  const filtered = useMemo(
    () =>
      produkList.filter((produk) => {
        const cocokKeyword = !debouncedKeyword || [produk.nama, produk.sku].some((field) => field.toLowerCase().includes(debouncedKeyword));
        const cocokToko = !toko || produk.toko.nama === toko;
        const cocokKategori = !kategoriAktif || produk.kategori === kategoriAktif;
        return cocokKeyword && cocokToko && cocokKategori;
      }),
    [produkList, debouncedKeyword, toko, kategoriAktif],
  );

  const { page, setPage, totalPages, pageItems, rangeStart, rangeEnd } = usePagination(filtered, PAGE_SIZE);

    const handleEditSave = async (
    id: number,
    data: { nama: string; harga: number; status: any; kategori: string; bahan: string; teknik: string },
  ) => {
    const response = await produkApi.update(id, data);
    const updated = response.data;
    setProdukList((current) => current.map((p) => (p.id === updated.id ? updated : p)));
    showToast("Karya berhasil diperbarui.");
    await invalidateCache([CACHE_TAGS.produk]);
  };
  const handleShare = async (produk: Produk) => {
    const text = `${produk.nama} (${produk.sku}) — Katalog Kampung Keramik Dinoyo`;
    try {
      await navigator.clipboard.writeText(text);
      showToast("Info produk disalin untuk dibagikan.", "info");
    } catch {
      showToast(text, "info");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const { message } = await produkApi.remove(deleteTarget.id);
      setProdukList((current) => current.filter((produk) => produk.id !== deleteTarget.id));
      showToast(message);
      setDeleteTarget(null);
      await invalidateCache([CACHE_TAGS.produk]);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Gagal menghapus produk", "error");
    } finally {
      setDeleting(false);
    }
  };

  const viewButton = (mode: ViewMode, label: string, Icon: typeof Rows3) => (
    <button
      type="button"
      onClick={() => setView(mode)}
      aria-pressed={view === mode}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-lg transition",
        view === mode ? "bg-surface-lowest text-primary shadow-card" : "text-on-surface-variant hover:text-on-surface",
      )}
    >
      <Icon className="size-[18px]" aria-hidden />
    </button>
  );

  return (
    <>
      <section aria-label="Filter produk" className="flex flex-col gap-3 rounded-2xl bg-surface-lowest p-3 shadow-card lg:flex-row lg:items-center">
        <SearchInput
          value={keyword}
          onChange={setKeyword}
          placeholder={modePengrajin ? "Cari nama karya atau kode SKU…" : "Cari nama keramik atau kode SKU…"}
          label="Cari produk"
          className="lg:flex-[1.6]"
        />
        {/* Filter kategori cukup lewat chip di bawah; dropdown toko hanya bila ada lebih dari satu toko. */}
        {tampilFilterToko && (
          <FilterSelect label="Filter toko" icon={<Store />} value={toko} options={tokoOptions} onChange={setToko} className="lg:max-w-72 lg:flex-1" />
        )}
        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <p className="text-xs whitespace-nowrap text-on-surface-variant">
            Menampilkan <strong className="text-on-surface">{filtered.length}</strong> karya
          </p>
          <div className="flex gap-1 rounded-xl bg-surface-low p-1">
            {viewButton("list", "Tampilan tabel", Rows3)}
            {viewButton("grid", "Tampilan grid", LayoutGrid)}
          </div>
        </div>
      </section>

      <div className="scrollbar-thin -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ChipGroup label="Kategori produk" options={kategoriChips} value={kategoriAktif} onChange={setKategoriAktif} className="flex-nowrap" />
      </div>

      <section className="overflow-hidden rounded-2xl bg-surface-lowest shadow-card" aria-label="Daftar produk">
        {pageItems.length === 0 ? (
          produkList.length === 0 ? (
            <EmptyState
              title={modePengrajin ? "Toko Anda belum punya produk" : "Katalog masih kosong"}
              description="Tambahkan karya pertama beserta harga, stok, dan fotonya agar tampil di direktori."
              action={
                <ButtonLink href="/produk/tambah">
                  <Plus className="size-4" aria-hidden />
                  Tambah Produk
                </ButtonLink>
              }
            />
          ) : (
            <EmptyState title="Produk tidak ditemukan" description="Ubah kata kunci atau pilih kategori lain." />
          )
        ) : view === "list" ? (
          <ProdukTable rows={pageItems} onEdit={setEditingProduk} onDelete={setDeleteTarget} onVisibility={handleVisibility} visibilityBusy={visibilityBusy} />
        ) : (
          <ProdukGrid items={pageItems} onEdit={setEditingProduk} onDelete={setDeleteTarget} onVisibility={handleVisibility} visibilityBusy={visibilityBusy} />
        )}
        <Pagination
          className="border-t border-outline-variant/30 px-4 py-4 sm:px-6"
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          summary={`Menampilkan data ${rangeStart} - ${rangeEnd} dari ${filtered.length} karya (total koleksi ${totalKoleksi})`}
        />
      </section>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Hapus produk dari katalog?"
        description={
          <>
            <strong className="text-on-surface">{deleteTarget?.nama}</strong> ({deleteTarget?.sku}) tidak akan tampil lagi di etalase publik.
          </>
        }
        confirmLabel="Ya, Hapus Produk"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
      <EditProdukModal
        produk={editingProduk}
        open={editingProduk !== null}
        kategoriList={kategori.map((k) => k.nama)}
        onClose={() => setEditingProduk(null)}
        onSave={handleEditSave}
      />
    </>
  );
}
