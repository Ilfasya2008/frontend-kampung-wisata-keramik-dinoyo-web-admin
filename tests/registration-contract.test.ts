import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

const { register, uploadRegistrationKtp } = await import("@/lib/actions/auth");

afterEach(() => vi.unstubAllGlobals());

describe("registration KTP token contract", () => {
  it("returns upload token without exposing URL", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { token: "opaque-token", url: "/private/path" } }), { status: 201 })));
    const result = await uploadRegistrationKtp(new File(["image"], "ktp.png", { type: "image/png" }));
    expect(result).toEqual({ ok: true, token: "opaque-token" });
    expect(JSON.stringify(result)).not.toContain("/private/path");
  });

  it("sends ktpUploadToken as registration payload field", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "OK" }), { status: 201 }));
    vi.stubGlobal("fetch", fetch);
    await register({ nama: "A", umur: 30, nik: "1", whatsapp: "08", toko: "Toko", lokasi: "Lokasi", peran: "Pemilik Toko", username: "user", email: "a@example.com", password: "Password1", ktpUploadToken: "opaque-token" });
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toHaveProperty("ktpUploadToken", "opaque-token");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).not.toHaveProperty("fotoKtp");
  });
});
