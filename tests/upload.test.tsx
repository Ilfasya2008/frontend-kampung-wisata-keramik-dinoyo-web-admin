import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MediaSection } from "@/app/(admin)/toko/components/form/MediaSection";
import { ToastProvider } from "@/context/ToastContext";
import { FOTO_MAX_BYTES, validateFoto } from "@/lib/validation/upload";

const file = (name: string, type: string, size = 2048) => new File([new Uint8Array(size)], name, { type });
const EMPTY = { foto: null };

describe("validateFoto", () => {
  it("menerima JPG/PNG/WebP sampai 2 MB", () => {
    expect(validateFoto(file("a.jpg", "image/jpeg"))).toBeUndefined();
    expect(validateFoto(file("a.png", "image/png", FOTO_MAX_BYTES))).toBeUndefined();
    expect(validateFoto(file("a.webp", "image/webp"))).toBeUndefined();
  });

  it("menolak tipe lain, berkas kosong, dan berkas terlalu besar", () => {
    expect(validateFoto(file("a.gif", "image/gif"))).toMatch(/JPG, PNG, atau WebP/);
    expect(validateFoto(file("a.pdf", "application/pdf"))).toMatch(/JPG, PNG, atau WebP/);
    expect(validateFoto(file("a.png", "image/png", 0))).toMatch(/kosong/);
    expect(validateFoto(file("a.png", "image/png", FOTO_MAX_BYTES + 1))).toMatch(/melebihi batas 2\.0 MB/);
  });
});

describe("MediaSection", () => {
  it("berkas tidak valid → pesan error, tidak diteruskan ke form", async () => {
    const onFileChange = vi.fn();
    render(<MediaSection files={EMPTY} onFileChange={onFileChange} />, { wrapper: ToastProvider });
    // applyAccept:false → meniru pengguna yang memilih "Semua berkas" di dialog sistem.
    await userEvent.setup({ applyAccept: false }).upload(screen.getByLabelText("Unggah foto sampul"), file("skrip.svg", "image/svg+xml"));
    expect(screen.getByRole("alert").textContent).toMatch(/JPG, PNG, atau WebP/);
    expect(onFileChange).not.toHaveBeenCalled();
  });

  it("foto sampul valid → diteruskan ke form", async () => {
    const onFileChange = vi.fn();
    const sampul = file("sampul.png", "image/png");
    render(<MediaSection files={EMPTY} onFileChange={onFileChange} />, { wrapper: ToastProvider });
    await userEvent.upload(screen.getByLabelText("Unggah foto sampul"), sampul);
    expect(onFileChange).toHaveBeenCalledWith("foto", sampul);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("menampilkan error unggah dari server & status sampul cloud", () => {
    render(
      <MediaSection
        saved="https://abc123.public.blob.vercel-storage.com/toko/sari-asih/sampul-Xy12.webp"
        files={EMPTY}
        onFileChange={() => undefined}
        uploadErrors={{ foto: "Penyimpanan berkas belum dikonfigurasi atau sedang tidak dapat dihubungi." }}
      />,
      { wrapper: ToastProvider },
    );
    expect(screen.getByRole("alert").textContent).toMatch(/Penyimpanan berkas/);
    expect(screen.getByText("Tersimpan di cloud")).toBeTruthy();
    expect(screen.getByText("sampul-Xy12.webp")).toBeTruthy();
  });
});
