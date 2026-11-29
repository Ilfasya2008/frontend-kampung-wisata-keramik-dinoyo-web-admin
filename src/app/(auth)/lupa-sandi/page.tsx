import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FreshOnNavigate } from "@/components/layout/FreshOnNavigate";
import { getCurrentUser } from "@/lib/dal";
import { LoginBrandPanel } from "../login/components/LoginBrandPanel";
import { ForgotPasswordForm } from "./components/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Lupa Kata Sandi",
};

export default function LupaSandiPage() {
  return (
    <div className="grid min-h-dvh w-full max-w-full grid-cols-[minmax(0,1fr)] overflow-x-hidden bg-surface lg:grid-cols-2">
      <LoginBrandPanel />
      <section className="flex min-w-0 items-center justify-center px-4 py-10 sm:px-10 lg:px-16 lg:py-16 xl:px-24">
        <FreshOnNavigate>
          <ForgotPasswordForm />
        </FreshOnNavigate>
      </section>
      <Suspense fallback={null}>
        <AlihkanBilaSudahMasuk />
      </Suspense>
    </div>
  );
}

async function AlihkanBilaSudahMasuk() {
  const user = await getCurrentUser().catch(() => null);
  if (user) redirect("/");
  return null;
}
