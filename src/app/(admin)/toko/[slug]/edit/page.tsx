import { redirect } from "next/navigation";

export default async function RedirectTokoEditPage({ params }: PageProps<"/toko/[slug]/edit">) {
  const { slug } = await params;
  redirect(`/toko/${encodeURIComponent(slug)}`);
}
