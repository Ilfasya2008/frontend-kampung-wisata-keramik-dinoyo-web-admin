"use client";

import { ArrowLeft, MailCheck, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/FormField";
import { requestPasswordReset } from "@/lib/actions/auth";
import { validateEmail } from "@/lib/validation/auth";

interface FormErrors {
  email?: string;
  form?: string;
}

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setSubmitting] = useState(false);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);

  const emailRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const emailError = validateEmail(email);
    if (emailError) {
      setErrors({ email: emailError });
      emailRef.current?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await requestPasswordReset(email.trim());
      if (!result.ok) {
        setErrors({
          email: result.fieldErrors.email,
          form: result.fieldErrors.email ? undefined : result.message,
        });
        setSubmitting(false);
        return;
      }
      setConfirmationMessage(result.message);
      setSubmitting(false);
    } catch {
      setErrors({ form: "Server tidak dapat dihubungi. Coba lagi." });
      setSubmitting(false);
    }
  };

  if (confirmationMessage) {
    return (
      <div className="w-full min-w-0 max-w-xl rounded-3xl bg-surface-lowest p-6 shadow-float sm:p-10 xl:p-12">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-fixed/60 text-primary">
          <MailCheck className="size-6" aria-hidden />
        </span>
        <h2 className="mt-5 font-serif text-2xl leading-8 font-bold text-on-surface lg:text-3xl lg:leading-10">
          Periksa Kotak Masuk Email Anda
        </h2>
        <p role="status" className="mt-3 text-base leading-6 text-on-surface-variant">
          {confirmationMessage}
        </p>
        <div className="mt-6 rounded-2xl bg-surface-low p-4 text-sm leading-6 text-on-surface-variant">
          <p className="font-semibold text-on-surface">Belum menerima email dalam beberapa menit?</p>
          <p className="mt-1">
            Periksa folder <strong>Spam</strong>, <strong>Junk</strong>, atau <strong>Promosi</strong> pada layanan email Anda. Tautan hanya berlaku selama 30 menit.
          </p>
        </div>
        <div className="mt-8">
          <Link
            href="/login"
            className="inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-base font-semibold text-on-primary transition-colors hover:bg-primary/90"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Kembali ke Halaman Masuk
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 max-w-xl rounded-3xl bg-surface-lowest p-6 shadow-float sm:p-10 xl:p-12">
      <h2 className="font-serif text-2xl leading-8 font-bold text-on-surface lg:text-3xl lg:leading-10">
        Lupa Kata Sandi
      </h2>
      <p className="mt-2 text-base leading-6 text-on-surface-variant lg:text-lg lg:leading-7">
        Masukkan alamat email akun Anda untuk menerima tautan pengaturan ulang kata sandi.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-8 flex min-w-0 flex-col gap-6">
        {errors.form && (
          <p role="alert" className="rounded-xl bg-error-container px-4 py-3 text-sm font-semibold text-error">
            {errors.form}
          </p>
        )}

        <TextField
          ref={emailRef}
          label="Email"
          labelSize="md"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="nama@email.com"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors((current) => ({ ...current, email: validateEmail(event.target.value) }));
          }}
          onBlur={() => email && setErrors((current) => ({ ...current, email: validateEmail(email) }))}
          error={errors.email}
        />

        <Button type="submit" size="lg" fullWidth isLoading={isSubmitting} className="h-[52px]">
          Kirim Tautan Reset
          {!isSubmitting && <Send className="size-4" aria-hidden />}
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
