import {
  ChartColumnBig,
  ChartSpline,
  House,
  IdCard,
  LayoutGrid,
  type LucideIcon,
  PackagePlus,
  Palette,
  Store,
  UserCog,
  Warehouse,
} from "lucide-react";
import type { Permission } from "@/types";
import { safeRedirectPath } from "@/lib/session";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Izin yang dibutuhkan agar menu tampil (hanya UI — penegakan ada di DAL & API). */
  izin: Permission;
  /** Rute lain yang tetap menandai menu ini aktif (mis. halaman edit toko). */
  matches?: RegExp;
}

/**
 * Menu sidebar. Setiap pengguna hanya melihat menu yang izinnya ia miliki:
 *   admin     → Dashboard, Kelola Toko & Pengrajin, Akun Pengrajin, Laporan & Kunjungan, Profil
 *   pengrajin → Dashboard Toko, Kelola Toko & Pengrajin, Laporan Toko, Profil
 * Catatan: Tambah Toko dan Kelola Produk sudah terintegrasi langsung di dalam halaman Kelola Toko (/toko).
 */
export const ADMIN_NAV: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutGrid, izin: "dashboard:read" },
  { label: "Dashboard Toko", href: "/beranda", icon: House, izin: "beranda:read" },
  { label: "Kelola Toko & Pengrajin", href: "/toko", icon: Store, izin: "toko:read", matches: /^\/toko\/.+/ },
  { label: "Akun Pengrajin", href: "/akun", icon: IdCard, izin: "akun:read" },
  { label: "Laporan & Kunjungan", href: "/laporan", icon: ChartSpline, izin: "laporan:read" },
  { label: "Laporan Kunjungan Toko", href: "/laporan-toko", icon: ChartColumnBig, izin: "laporan-toko:read" },
  { label: "Profil & Keamanan Akun", href: "/profil", icon: UserCog, izin: "profil:update" },
];

/** Halaman awal sesuai peran: menu pertama yang boleh diakses pengguna. */
export function homePathFor(izin: Permission[]): string {
  return ADMIN_NAV.find((item) => izin.includes(item.izin))?.href ?? "/login";
}

/** Resolve requested internal route only when it belongs to a permitted navigation item. */
export function authorizedPathFor(value: unknown, izin: Permission[]): string {
  const path = safeRedirectPath(value, "");
  if (!path) return homePathFor(izin);
  const pathname = path.split(/[?#]/, 1)[0];
  if (new URL(path, "http://localhost").pathname !== pathname) return homePathFor(izin);
  if (pathname === "/toko/tambah") return izin.includes("toko:create") ? path : homePathFor(izin);
  if (pathname === "/produk/tambah" || pathname.startsWith("/produk/tambah/")) return izin.includes("produk:create") ? path : homePathFor(izin);
  if (pathname === "/produk" || pathname.startsWith("/produk/")) return izin.includes("produk:read") ? path : homePathFor(izin);
  const allowed = ADMIN_NAV.some((item) => izin.includes(item.izin) &&
    (pathname === item.href || pathname.startsWith(`${item.href}/`) || item.matches?.test(pathname)));
  return allowed ? path : homePathFor(izin);
}

export const PORTAL_PUBLIK_URL = "https://keramikdinoyo.id";
