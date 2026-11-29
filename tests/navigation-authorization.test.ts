import { describe, expect, it } from "vitest";
import { authorizedPathFor, homePathFor } from "@/constants/navigation";

describe("authorizedPathFor", () => {
  it("falls back when admin requests beranda without permission", () => {
    expect(authorizedPathFor("/beranda", ["dashboard:read"])).toBe("/dashboard");
  });
  it("falls back when artisan requests dashboard without permission", () => {
    expect(authorizedPathFor("/dashboard", ["beranda:read"])).toBe("/beranda");
  });
  it("allows nested routes within permitted navigation item", () => {
    expect(authorizedPathFor("/toko/dinoyo?edit=1", ["toko:read"])).toBe("/toko/dinoyo?edit=1");
  });
  it("rejects false prefix boundary", () => {
    expect(authorizedPathFor("/tokopedia", ["toko:read"])).toBe("/toko");
  });
  it("requires toko:create for add shop page", () => {
    expect(authorizedPathFor("/toko/tambah", ["toko:read"])).toBe("/toko");
    expect(authorizedPathFor("/toko/tambah", ["toko:create"])).toBe("/toko/tambah");
  });
  it("authorizes product listing via menu entry and requires produk:create for add product page", () => {
    expect(authorizedPathFor("/produk", ["toko:read"])).toBe("/toko");
    expect(authorizedPathFor("/produk", ["produk:read"])).toBe("/produk");
    expect(authorizedPathFor("/produk/42", ["produk:read"])).toBe("/produk/42");
    expect(authorizedPathFor("/produk/tambah", ["produk:read"])).toBe("/produk");
    expect(authorizedPathFor("/produk/tambah", ["produk:create"])).toBe("/produk/tambah");
    expect(authorizedPathFor("/produk/tambah/deep", ["produk:create"])).toBe("/produk/tambah/deep");
  });
  it("rejects encoded separators and external redirect paths", () => {
    expect(authorizedPathFor("/produk%2Ftambah", ["produk:create"])).toBe("/login");
    expect(authorizedPathFor("//evil.example/produk", ["produk:read"])).toBe("/produk");
    expect(authorizedPathFor("/\\evil.example/produk", ["produk:read"])).toBe("/produk");
    expect(authorizedPathFor("//evil.example/produk", [])).toBe("/login");
  });
  it("uses normal role homes", () => {
    expect(homePathFor(["dashboard:read"])).toBe("/dashboard");
    expect(homePathFor(["beranda:read"])).toBe("/beranda");
  });
});
