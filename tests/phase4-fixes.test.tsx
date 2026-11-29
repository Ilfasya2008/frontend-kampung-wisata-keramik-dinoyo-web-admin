import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ReviewPengajuanDialog } from "@/app/(admin)/dashboard/components/ReviewPengajuanDialog";
import { WhatsappTrafficCard } from "@/app/(admin)/dashboard/components/WhatsappTrafficCard";
import { KATEGORI_SPESIALISASI, toFormValues } from "@/app/(admin)/toko/components/form/formConfig";
import { KATEGORI_OPTIONS, spesialisasiTone } from "@/app/(admin)/toko/components/tokoMeta";
import type { PengajuanToko, Toko } from "@/types";

const dal = vi.hoisted(() => ({ getSessionToken: vi.fn(), authFetch: vi.fn() }));
vi.mock("@/lib/dal", () => dal);

const { GET: getPengajuanKtp } = await import("@/app/api/pengajuan/[slug]/foto-ktp/route");
const { GET: getTokoKtp } = await import("@/app/api/toko/[slug]/foto-ktp/route");

beforeEach(() => {
  dal.getSessionToken.mockReset();
  dal.authFetch.mockReset();
});

describe("KTP route handlers", () => {
  it.each([
    ["pengajuan", getPengajuanKtp],
    ["toko", getTokoKtp],
  ])("%s: validates slug, checks session early, and maps upstream statuses", async (_label, handler) => {
    const req = new Request("http://localhost/api/test");

    const badSlug = await handler(req, { params: Promise.resolve({ slug: "../bad" }) });
    expect(badSlug.status).toBe(400);
    expect(await badSlug.text()).toBe("Invalid slug");
    expect(dal.getSessionToken).not.toHaveBeenCalled();

    dal.getSessionToken.mockResolvedValueOnce(undefined);
    const noSession = await handler(req, { params: Promise.resolve({ slug: "toko-valid" }) });
    expect(noSession.status).toBe(401);
    expect(await noSession.text()).toBe("Unauthorized");
    expect(dal.authFetch).not.toHaveBeenCalled();

    for (const [status, expected] of [
      [401, "Unauthorized"],
      [403, "Forbidden"],
      [404, "Not found"],
      [429, "Too many requests"],
      [502, "Upstream error"],
    ] as const) {
      dal.getSessionToken.mockResolvedValueOnce("tok");
      dal.authFetch.mockResolvedValueOnce(new Response("err", { status }));
      const res = await handler(req, { params: Promise.resolve({ slug: "toko-valid" }) });
      expect(res.status).toBe(status);
      expect(await res.text()).toBe(expected);
    }
  });
});

describe("WhatsappTrafficCard", () => {
  it("guards 0-click height against NaN% and formats negative growth without +-", () => {
    const { container } = render(
      <WhatsappTrafficCard
        whatsapp={{
          totalKlik: 0,
          pertumbuhan: -15,
          harian: [{ hari: "Sen", nilai: 0 }],
          gang: [],
        }}
      />,
    );
    expect(screen.getByText("-15%")).toBeTruthy();
    expect(screen.queryByText("+-15%")).toBeNull();
    expect(screen.getByText("Klik kontak 7 hari terakhir")).toBeTruthy();
    const bar = container.querySelector("[title='Sen: 0 klik']") as HTMLElement;
    expect(bar.style.height).toBe("0%");
  });
});

describe("ReviewPengajuanDialog", () => {
  const makeItem = (slug: string, pengrajin: string): PengajuanToko => ({
    slug,
    nama: `Studio ${slug}`,
    pengrajin,
    keahlian: "Putar",
    lokasiGang: "Gang I",
    diajukanPada: "2026-01-01T00:00:00.000Z",
    batasWaktu: "2026-01-04T00:00:00.000Z",
    status: "menunggu",
    foto: "/images/sampul-galeri.jpg",
    hasFotoKtp: true,
  });

  it("resets alasan and KTP error state when item slug changes, and supports retry", async () => {
    const noop = () => undefined;
    const { rerender } = render(
      <ReviewPengajuanDialog
        item={makeItem("toko-a", "Budi")}
        kedaluwarsa={false}
        sisaWaktu="2 hari"
        isBusy={false}
        onClose={noop}
        onDecision={noop}
        onCorrection={noop}
      />,
    );

    const textarea = screen.getByLabelText("Minta Perbaikan KTP") as HTMLTextAreaElement;
    await userEvent.type(textarea, "Buram");
    expect(textarea.value).toBe("Buram");

    fireEvent.error(screen.getByAltText("KTP Budi"));
    expect(screen.getByRole("alert").textContent).toMatch(/gagal dimuat/i);

    await userEvent.click(screen.getByRole("button", { name: /coba lagi/i }));
    expect(screen.getByAltText("KTP Budi").getAttribute("src")).toContain("v=1");

    fireEvent.error(screen.getByAltText("KTP Budi"));
    rerender(
      <ReviewPengajuanDialog
        item={makeItem("toko-b", "Sari")}
        kedaluwarsa={false}
        sisaWaktu="2 hari"
        isBusy={false}
        onClose={noop}
        onDecision={noop}
        onCorrection={noop}
      />,
    );

    expect((screen.getByLabelText("Minta Perbaikan KTP") as HTMLTextAreaElement).value).toBe("");
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByAltText("KTP Sari")).toBeTruthy();
  });
});

describe("Toko canonical categories", () => {
  it("normalizes legacy shop categories and deduplicates in toFormValues", () => {
    expect(KATEGORI_SPESIALISASI).toEqual([
      "Semi-Porselen",
      "Gerabah",
      "Galeri Suvenir",
      "Workshop Edukasi",
      "Keramik Hias",
      "Porselen Halus",
    ]);
    expect(KATEGORI_OPTIONS.map((o) => o.value)).toEqual(["", ...KATEGORI_SPESIALISASI]);
    for (const cat of KATEGORI_SPESIALISASI) expect(spesialisasiTone(cat)).toBeTruthy();

    const values = toFormValues({
      id: 1,
      slug: "sari",
      nama: "Sari",
      nib: "123",
      keterangan: "",
      pemilik: "Ibu Sari",
      whatsapp: "+62 812-3341-9081",
      lokasiGang: "Gg. IX",
      wilayah: "Koridor Jl. MT Haryono (Depan)",
      alamat: "Jl. MT Haryono",
      koordinat: "-7.9421, 112.6087",
      spesialisasi: "Gerabah Alami",
      kategori: ["Gerabah Alami", "Guci & Hiasan", "Custom & Art", "Tableware Kafe", "Edukasi Workshop", "Galeri Suvenir"],
      jumlahProduk: 0,
      tahunBerdiri: 2010,
      deskripsi: "",
      jamBuka: "Senin - Minggu, 09.00 - 17.00",
      status: "terverifikasi",
      foto: "/images/sampul-galeri.jpg",
      aktifPublik: true,
      akreditasi: true,
      diperbarui: "2026-01-01",
    } satisfies Toko);

    expect(values.kategori).toEqual(["Gerabah", "Keramik Hias", "Porselen Halus", "Workshop Edukasi", "Galeri Suvenir"]);
  });
});
