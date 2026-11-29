import type { Metadata } from "next";
import { Suspense } from "react";
import { FreshOnNavigate } from "@/components/layout/FreshOnNavigate";
import { Skeleton } from "@/components/ui/Skeleton";
import { LoginBrandPanel } from "../login/components/LoginBrandPanel";
import { ResetPasswordForm } from "./components/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Atur Ulang Kata Sandi",
};

interface ResetSandiPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function ResetSandiPage({ searchParams }: ResetSandiPageProps) {
  return (
    <div className="grid min-h-dvh w-full max-w-full grid-cols-[minmax(0,1fr)] overflow-x-hidden bg-surface lg:grid-cols-2">
      <LoginBrandPanel />
      <section className="flex min-w-0 items-center justify-center px-4 py-10 sm:px-10 lg:px-16 lg:py-16 xl:px-24">
        <Suspense fallback={<ResetPasswordSkeleton />}>
          <FormAturUlang searchParams={searchParams} />
        </Suspense>
      </section>
    </div>
  );
}

async function FormAturUlang({ searchParams }: ResetSandiPageProps) {
  const params = await searchParams;
  const rawToken = typeof params.token === "string" ? params.token : Array.isArray(params.token) ? params.token[0] : undefined;

  return (
    <FreshOnNavigate>
      <ResetPasswordForm token={rawToken} />
    </FreshOnNavigate>
  );
}

function ResetPasswordSkeleton() {
  return (
    <div className="w-full max-w-xl rounded-3xl bg-surface-lowest p-6 shadow-float sm:p-10 xl:p-12" role="status" aria-label="Memuat formulir atur ulang kata sandi">
      <h2 className="font-serif text-2xl leading-8 font-bold text-on-surface lg:text-3xl lg:leading-10">Atur Ulang Kata Sandi</h2>
      <p className="mt-2 text-base leading-6 text-on-surface-variant lg:text-lg lg:leading-7">Buat kata sandi baru untuk akun Anda.</p>
      <div className="mt-8 flex flex-col gap-6">
        <Skeleton className="h-[76px] w-full" />
        <Skeleton className="h-[76px] w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
