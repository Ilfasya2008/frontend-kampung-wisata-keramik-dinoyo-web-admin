import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/app/(auth)/login/components/LoginForm";
import { ForgotPasswordForm } from "@/app/(auth)/lupa-sandi/components/ForgotPasswordForm";
import { ResetPasswordForm } from "@/app/(auth)/reset-sandi/components/ResetPasswordForm";
import { ToastProvider } from "@/context/ToastContext";
import { UserAuthProvider } from "@/lib/user-auth";

const routerMock = vi.hoisted(() => ({
  replace: vi.fn(),
  refresh: vi.fn(),
  push: vi.fn(),
}));

const authActions = vi.hoisted(() => ({
  requestPasswordReset: vi.fn(),
  resetPassword: vi.fn(),
  login: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
}));

vi.mock("@/lib/actions/auth", () => authActions);

beforeEach(() => {
  routerMock.replace.mockReset();
  routerMock.refresh.mockReset();
  authActions.requestPasswordReset.mockReset();
  authActions.resetPassword.mockReset();
  authActions.login.mockReset();
});

describe("Self-Service Password Reset UI", () => {
  it("LoginForm links 'Lupa kata sandi?' to /lupa-sandi", () => {
    render(
      <ToastProvider>
        <UserAuthProvider user={null}>
          <LoginForm
            nextPath="/dashboard"
            justLoggedOut={false}
            sessionExpired={false}
            justRegistered={false}
            justReset={false}
          />
        </UserAuthProvider>
      </ToastProvider>,
    );

    const forgotLink = screen.getByRole("link", { name: /lupa kata sandi\?/i });
    expect(forgotLink.getAttribute("href")).toBe("/lupa-sandi");
  });

  it("ForgotPasswordForm validates empty email and displays confirmation state after success", async () => {
    const user = userEvent.setup();
    authActions.requestPasswordReset.mockResolvedValueOnce({
      ok: true,
      message: "Jika email terdaftar dan aktif, tautan atur ulang kata sandi telah dikirim.",
    });

    render(<ForgotPasswordForm />);

    await user.click(screen.getByRole("button", { name: /kirim tautan reset/i }));
    expect(screen.getByText("Email wajib diisi.")).toBeTruthy();
    expect(authActions.requestPasswordReset).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/email/i), "siti@dinoyo.id");
    await user.click(screen.getByRole("button", { name: /kirim tautan reset/i }));

    expect(authActions.requestPasswordReset).toHaveBeenCalledWith("siti@dinoyo.id");
    expect(await screen.findByText(/periksa kotak masuk email anda/i)).toBeTruthy();
    expect(screen.getByText(/jika email terdaftar dan aktif/i)).toBeTruthy();
    expect(screen.getByRole("link", { name: /kembali ke halaman masuk/i }).getAttribute("href")).toBe("/login");
  });

  it("ResetPasswordForm renders invalid notice when token is missing or short", () => {
    render(<ResetPasswordForm token={undefined} />);

    expect(screen.getByText(/tautan reset tidak valid/i)).toBeTruthy();
    expect(screen.getByRole("link", { name: /minta tautan reset baru/i }).getAttribute("href")).toBe("/lupa-sandi");
  });

  it("ResetPasswordForm validates password mismatch and redirects to /login?reset=berhasil on success", async () => {
    const user = userEvent.setup();
    const validToken = "t".repeat(43);
    authActions.resetPassword.mockResolvedValueOnce({
      ok: true,
      message: "Kata sandi berhasil diatur ulang. Silakan masuk dengan kata sandi baru.",
    });

    render(<ResetPasswordForm token={validToken} />);

    await user.type(screen.getByLabelText(/^kata sandi baru/i), "KeramikDinoyo2026");
    await user.type(screen.getByLabelText(/konfirmasi kata sandi baru/i), "BerbedaSandi2026");
    await user.click(screen.getByRole("button", { name: /simpan kata sandi baru/i }));

    expect(screen.getByText("Konfirmasi kata sandi tidak sama.")).toBeTruthy();
    expect(authActions.resetPassword).not.toHaveBeenCalled();

    const confirmInput = screen.getByLabelText(/konfirmasi kata sandi baru/i);
    await user.clear(confirmInput);
    await user.type(confirmInput, "KeramikDinoyo2026");
    await user.click(screen.getByRole("button", { name: /simpan kata sandi baru/i }));

    expect(authActions.resetPassword).toHaveBeenCalledWith({
      token: validToken,
      passwordBaru: "KeramikDinoyo2026",
    });
    expect(routerMock.replace).toHaveBeenCalledWith("/login?reset=berhasil");
  });
});
