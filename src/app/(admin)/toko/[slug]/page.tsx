import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { FreshOnNavigate } from "@/components/layout/FreshOnNavigate";
import { ApiError } from "@/lib/api/config";
import { getProdukList, getToko, getTokoProduk } from "@/lib/api/server";
import { requirePermission } from "@/lib/dal";
import { ShopDetailManager } from "../components/ShopDetailManager";
import { toFormValues } from "../components/form/formConfig";

const loadTokoData = cache(async (slug: string) => {
  try {
    const [toko, produkList, { kategori: kategoriList }] = await Promise.all([
      getToko(slug),
      getTokoProduk(slug).catch(() => []),
      getProdukList().catch(() => ({ kategori: [] })),
    ]);
    return { toko, produkList, kategoriList };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }: PageProps<"/toko/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { toko } = await loadTokoData(slug);
  return { title: `Kelola ${toko.nama}` };
}

/** Halaman Rincian Toko: Kelola Profil Toko, Katalog Produk Toko, & Dokumen KTP */
export default async function EditTokoPage({ params }: PageProps<"/toko/[slug]">) {
  const user = await requirePermission("toko:update");
  const { slug } = await params;
  const { toko, produkList, kategoriList } = await loadTokoData(slug);

  return (
    <FreshOnNavigate>
      <ShopDetailManager
        toko={toko}
        initialValues={toFormValues(toko)}
        produkList={produkList}
        kategoriList={kategoriList}
        canViewKtp={user.role === "admin" && toko.hasFotoKtp === true}
      />
    </FreshOnNavigate>
  );
}
