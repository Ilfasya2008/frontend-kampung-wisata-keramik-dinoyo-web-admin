import { afterEach, describe, expect, it, vi } from "vitest";

const incomingHeaders = vi.hoisted(() => new Headers());

vi.mock("next/headers", () => ({ headers: async () => incomingHeaders }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));

const { register, uploadRegistrationKtp } = await import("@/lib/actions/auth");

afterEach(() => {
  vi.unstubAllGlobals();
  incomingHeaders.delete("x-forwarded-for");
  incomingHeaders.delete("user-agent");
});

describe("registration KTP token contract", () => {
  it("returns upload token without exposing URL and forwards client headers", async () => {
    incomingHeaders.set("x-forwarded-for", "203.0.113.10");
    incomingHeaders.set("user-agent", "TestBrowser/1.0");
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ data: { token: "opaque-token", url: "/private/path" } }), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await uploadRegistrationKtp(new File(["image"], "ktp.png", { type: "image/png" }));
    expect(result).toEqual({ ok: true, token: "opaque-token" });
    expect(JSON.stringify(result)).not.toContain("/private/path");
    expect(fetchMock.mock.calls[0][1].headers).toEqual({
      "Content-Type": "image/png",
      "X-Forwarded-For": "203.0.113.10",
      "User-Agent": "TestBrowser/1.0",
    });
  });

  it("rejects empty KTP files before calling API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await uploadRegistrationKtp(new File([], "ktp.png", { type: "image/png" }));
    expect(result).toEqual({ ok: false, message: "Foto KTP tidak boleh kosong." });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends ktpUploadToken as registration payload field", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "OK" }), { status: 201 }));
    vi.stubGlobal("fetch", fetch);
    await register({ nama: "A", umur: 30, nik: "1", whatsapp: "08", toko: "Toko", lokasi: "Lokasi", peran: "Pemilik Toko", username: "user", email: "a@example.com", password: "Password1", ktpUploadToken: "opaque-token" });
    expect(JSON.parse(fetch.mock.calls[0][1].body)).toHaveProperty("ktpUploadToken", "opaque-token");
    expect(JSON.parse(fetch.mock.calls[0][1].body)).not.toHaveProperty("fotoKtp");
  });
});
