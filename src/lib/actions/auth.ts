"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { API_BASE_URL } from "@/lib/api/config";
import { SESSION_COOKIE } from "@/lib/session";
import { authorizedPathFor } from "@/constants/navigation";
import type { FieldErrorDetail, LoginPayload, LoginResponse, RegisterPayload } from "@/types";

export type LoginResult = { ok: true; sapaan: string; redirectTo: string } | { ok: false; message: string };

export type RegisterResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors: Partial<Record<keyof RegisterPayload, string>> };

export type ForgotPasswordResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors: Partial<Record<"email", string>> };

export interface ResetPasswordPayload {
  token: string;
  passwordBaru: string;
}

export type ResetPasswordResult =
  | { ok: true; message: string }
  | { ok: false; message: string; fieldErrors: Partial<Record<keyof ResetPasswordPayload, string>> };

/**
 * IP & User-Agent asli pengguna. Tanpa X-Forwarded-For, Express melihat semua request
 * datang dari server Next.js sehingga pembatas laju (login, daftar, unggah KTP) berlaku kolektif.
 */
async function forwardedClientHeaders(): Promise<Record<string, string>> {
  const incoming = await headers();
  const forwardedFor = incoming.get("x-forwarded-for");
  // User-Agent browser asli → label perangkat di menu Profil & Keamanan (bukan "node" milik server Next.js).
  const userAgent = incoming.get("user-agent");
  return {
    ...(forwardedFor ? { "X-Forwarded-For": forwardedFor } : {}),
    ...(userAgent ? { "User-Agent": userAgent.slice(0, 255) } : {}),
  };
}

async function jsonHeaders() {
  return {
    "Content-Type": "application/json",
    ...(await forwardedClientHeaders()),
  };
}

type LoginInput = LoginPayload & { next?: string };

function revokeOnServer(token: string) {
  return fetch(`${API_BASE_URL}/auth/logout`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => undefined);
}

/**
 * Login dijalankan di server (Server Action): kredensial diteruskan ke Express,
 * lalu token sesi disimpan sebagai cookie HttpOnly — JavaScript di browser
 * tidak pernah melihat token tersebut.
 */
export async function login({ identifier, password, remember, next }: LoginInput): Promise<LoginResult> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: await jsonHeaders(),
      body: JSON.stringify({ identifier, password, remember }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, message: "Server API tidak dapat dihubungi." };
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    return { ok: false, message: body?.message ?? `Login gagal (${response.status})` };
  }

  const { token, expiresAt, user } = body.data as LoginResponse;
  const store = await cookies();

  // Rotasi sesi: sesi lama di browser ini (jika ada) dicabut, diganti ID baru.
  const oldToken = store.get(SESSION_COOKIE)?.value;
  if (oldToken) await revokeOnServer(oldToken);

  store.set(SESSION_COOKIE, token, {
    httpOnly: true, // tidak bisa dibaca JavaScript → aman dari pencurian via XSS
    secure: process.env.NODE_ENV === "production", // hanya lewat HTTPS di produksi
    sameSite: "lax", // tidak ikut terkirim pada request lintas situs → menahan CSRF
    path: "/",
    // "Ingat saya" → cookie persisten mengikuti masa berlaku sesi; selain itu hilang saat browser ditutup.
    expires: remember ? new Date(expiresAt) : undefined,
  });

  return { ok: true, sapaan: user.sapaan, redirectTo: authorizedPathFor(next, user.izin) };
}

/**
 * Pendaftaran pengrajin. Tidak membuat sesi: akun baru berstatus "menunggu"
 * dan baru bisa login setelah diaktifkan admin paguyuban.
 * Error per field dari API (422 validasi, 409 data sudah terdaftar) dipetakan ke kolomnya.
 */

export async function uploadRegistrationKtp(file: File): Promise<{ ok: true; token: string } | { ok: false; message: string }> {
  if (!(file instanceof File) || !["image/jpeg", "image/png", "image/webp"].includes(file.type)) return { ok: false, message: "Foto KTP harus JPG, PNG, atau WebP." };
  if (file.size === 0) return { ok: false, message: "Foto KTP tidak boleh kosong." };
  if (file.size > 2 * 1024 * 1024) return { ok: false, message: "Foto KTP maksimal 2 MB." };
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register/ktp`, {
      method: "POST",
      headers: { "Content-Type": file.type, ...(await forwardedClientHeaders()) },
      body: file,
      cache: "no-store",
    });
    const body = await response.json().catch(() => ({}));
    return response.ok ? { ok: true, token: body.data.token } : { ok: false, message: body.message ?? "Unggah foto KTP gagal." };
  } catch { return { ok: false, message: "Server API tidak dapat dihubungi." }; }
}
export async function register(payload: RegisterPayload): Promise<RegisterResult> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: await jsonHeaders(),
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    return { ok: false, message: "Server API tidak dapat dihubungi.", fieldErrors: {} };
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details: Partial<FieldErrorDetail>[] = Array.isArray(body?.error?.details) ? body.error.details : [];
    const fieldErrors: Partial<Record<keyof RegisterPayload, string>> = {};
    for (const { field, message } of details) {
      if (field && message && field in payload) fieldErrors[field as keyof RegisterPayload] = `${message}.`;
    }
    return { ok: false, message: body?.message ?? `Pendaftaran gagal (${response.status})`, fieldErrors };
  }
  return { ok: true, message: body?.message ?? "Pendaftaran berhasil." };
}

export async function requestPasswordReset(email: string): Promise<ForgotPasswordResult> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/lupa-sandi`, {
      method: "POST",
      headers: await jsonHeaders(),
      body: JSON.stringify({ email }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, message: "Server API tidak dapat dihubungi.", fieldErrors: {} };
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details: Partial<FieldErrorDetail>[] = Array.isArray(body?.error?.details) ? body.error.details : [];
    const fieldErrors: Partial<Record<"email", string>> = {};
    for (const { field, message } of details) {
      if (field === "email" && message) fieldErrors.email = `${message}.`;
    }
    return { ok: false, message: body?.message ?? `Permintaan reset gagal (${response.status})`, fieldErrors };
  }

  return {
    ok: true,
    message: body?.message ?? "Jika email terdaftar dan aktif, tautan atur ulang kata sandi telah dikirim.",
  };
}

export async function resetPassword(payload: ResetPasswordPayload): Promise<ResetPasswordResult> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/auth/reset-sandi`, {
      method: "POST",
      headers: await jsonHeaders(),
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    return { ok: false, message: "Server API tidak dapat dihubungi.", fieldErrors: {} };
  }

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const details: Partial<FieldErrorDetail>[] = Array.isArray(body?.error?.details) ? body.error.details : [];
    const fieldErrors: Partial<Record<keyof ResetPasswordPayload, string>> = {};
    for (const { field, message } of details) {
      if (field && message && field in payload) {
        fieldErrors[field as keyof ResetPasswordPayload] = `${message}.`;
      }
    }
    return { ok: false, message: body?.message ?? `Pengaturan ulang kata sandi gagal (${response.status})`, fieldErrors };
  }

  return {
    ok: true,
    message: body?.message ?? "Kata sandi berhasil diatur ulang. Silakan masuk dengan kata sandi baru.",
  };
}

/** Logout: cabut sesi di server (bukan sekadar hapus cookie), lalu kembali ke login. */
export async function logout() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await revokeOnServer(token);
  store.delete(SESSION_COOKIE);
  redirect("/login?keluar=1");
}


