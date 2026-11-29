"use client";

import { AlertCircle, ArrowLeft, Check, KeyRound, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormField";
import { resetPassword } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";
import { PASSWORD_RULES, passwordStrength, validateConfirmPassword, validatePassword } from "@/lib/validation/auth";

interface ResetPasswordFormProps {
  token?: string;
}

interface FormErrors {
  passwordBaru?: string;
  konfirmasi?: string;
  form?: string;
}

const STRENGTH = [
  { label: "", bar: "" },
  { label: "Lemah", bar: "bg-error w-1/4" },
  { label: "Cukup", bar: "bg-tertiary w-2/4" },
  { label: "Kuat", bar: "bg-secondary w-3/4" },
  { label: "Sangat kuat", bar: "bg-secondary w-full" },
] as const;

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const router = useRouter();
  const trimmedToken = token?.trim() ?? "";
  const isTokenValidShape = trimmedToken.length >= 32 && trimmedToken.length <= 128;

  const [passwordBaru, setPasswordBaru] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setSubmitting] = useState(false);

  const passwordRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isTokenValidShape) passwordRef.current?.focus();
  }, [isTokenValidShape]);

  if (!isTokenValidShape) {
    return (
      <div className="w-full min-w-0 max-w-xl rounded-3xl bg-surface-lowest p-6 shadow-float sm:p-10 xl:p-12">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-error-container text-error">
          <AlertCircle className="size-6" aria-hidden />
        </span>
        <h2 className="mt-5 font-serif text-2xl leading-8 font-bold text-on-surface lg:text-3xl lg:leading-10">
          Tautan Reset Tidak Valid
        </h2>
        <p role="alert" className="mt-3 text-base leading-6 text-on-surface-variant">
          Tautan pengaturan ulang kata sandi tidak lengkap, rusak, atau sudah tidak berlaku. Silakan minta tautan baru.
        </p>
        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/lupa-sandi"
            className="inline-flex h-[52px] w-full items-center justify-center rounded-xl bg-primary px-6 text-base font-semibold text-on-primary transition-colors hover:bg-primary/90"
          >
            Minta Tautan Reset Baru
          </Link>
          <Link
            href="/login"
            className="inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl text-base font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Kembali ke Halaman Masuk
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const passwordError = validatePassword(passwordBaru);
    const confirmError = validateConfirmPassword(konfirmasi, passwordBaru);
    if (passwordError) nextErrors.passwordBaru = passwordError;
    if (confirmError) nextErrors.konfirmasi = confirmError;

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      if (nextErrors.passwordBaru) passwordRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const result = await resetPassword({ token: trimmedToken, passwordBaru });
      if (!result.ok) {
        setErrors({
          passwordBaru: result.fieldErrors.passwordBaru,
          form: result.fieldErrors.passwordBaru ? undefined : result.message,
        });
        setSubmitting(false);
        return;
      }
      router.replace("/login?reset=berhasil");
    } catch {
      setErrors({ form: "Server tidak dapat dihubungi. Coba lagi." });
      setSubmitting(false);
    }
  };

  const strength = passwordStrength(passwordBaru);

  return (
    <div className="w-full min-w-0 max-w-xl rounded-3xl bg-surface-lowest p-6 shadow-float sm:p-10 xl:p-12">
      <h2 className="font-serif text-2xl leading-8 font-bold text-on-surface lg:text-3xl lg:leading-10">
        Atur Ulang Kata Sandi
      </h2>
      <p className="mt-2 text-base leading-6 text-on-surface-variant lg:text-lg lg:leading-7">
        Buat kata sandi baru untuk mengamankan kembali akun Anda.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 flex min-w-0 flex-col gap-6">
        {errors.form && (
          <div role="alert" className="rounded-xl bg-error-container px-4 py-3 text-sm font-semibold text-error">
            <p>{errors.form}</p>
            <Link href="/lupa-sandi" className="mt-1 inline-block underline">
              Minta tautan reset baru
            </Link>
          </div>
        )}

        <div className="flex min-w-0 flex-col gap-2">
          <TextField
            ref={passwordRef}
            label="Kata Sandi Baru"
            labelSize="md"
            name="passwordBaru"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            placeholder="Min. 8 karakter"
            hint="Huruf besar, huruf kecil, dan angka, tanpa spasi."
            value={passwordBaru}
            onChange={(event) => {
              const val = event.target.value;
              setPasswordBaru(val);
              if (errors.passwordBaru) setErrors((current) => ({ ...current, passwordBaru: validatePassword(val) }));
              if (errors.konfirmasi && konfirmasi) {
                setErrors((current) => ({ ...current, konfirmasi: validateConfirmPassword(konfirmasi, val) }));
              }
            }}
            error={errors.passwordBaru}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="rounded-lg px-2 py-1 text-base text-primary hover:bg-primary-fixed/50"
                aria-pressed={showPassword}
              >
                {showPassword ? "Sembunyikan" : "Tampilkan"}
              </button>
            }
          />
          {strength > 0 && (
            <>
              <div className="flex items-center gap-3" aria-live="polite">
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-high">
                  <span className={cn("block h-full rounded-full transition-[width] duration-300", STRENGTH[strength].bar)} />
                </span>
                <span className="w-20 text-right text-[11px] leading-[14px] font-semibold text-on-surface-variant">
                  {STRENGTH[strength].label}
                </span>
              </div>
              <ul className="grid grid-cols-1 gap-x-3 gap-y-1 sm:grid-cols-2" aria-label="Syarat kata sandi">
                {PASSWORD_RULES.map((rule) => {
                  const met = rule.test(passwordBaru);
                  return (
                    <li
                      key={rule.label}
                      className={cn("flex items-center gap-1.5 text-[11px] leading-[14px]", met ? "text-secondary" : "text-on-surface-variant")}
                    >
                      {met ? <Check className="size-3 shrink-0" aria-hidden /> : <X className="size-3 shrink-0" aria-hidden />}
                      <span>
                        {rule.label}
                        <span className="sr-only">{met ? " (terpenuhi)" : " (belum)"}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        <TextField
          label="Konfirmasi Kata Sandi Baru"
          labelSize="md"
          name="konfirmasi"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Ketik ulang kata sandi baru"
          value={konfirmasi}
          onChange={(event) => {
            const val = event.target.value;
            setKonfirmasi(val);
            if (errors.konfirmasi) setErrors((current) => ({ ...current, konfirmasi: validateConfirmPassword(val, passwordBaru) }));
          }}
          error={errors.konfirmasi}
        />

        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting} className="h-[52px]">
          Simpan Kata Sandi Baru
          {!isSubmitting && <KeyRound className="size-4" aria-hidden />}
        </Button>
      </form>

      <p className="mt-8 text-center text-base leading-[26px] text-on-surface-variant">
        <Link href="/login" className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline">
          <ArrowLeft className="size-4" aria-hidden />
          Kembali ke Halaman Masuk
        </Link>
      </p>
    </div>
  );
}
