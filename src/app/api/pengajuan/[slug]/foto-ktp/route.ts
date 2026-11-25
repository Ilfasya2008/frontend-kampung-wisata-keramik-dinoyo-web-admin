import { NextResponse } from "next/server";
import { authFetch } from "@/lib/dal";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const response = await authFetch(`/pengajuan/${encodeURIComponent(slug)}/foto-ktp`, { cache: "no-store" });
  if (!response.ok) return new NextResponse(response.status === 401 ? "Unauthorized" : "Not found", { status: response.status });

  return new NextResponse(response.body, {
    status: 200,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
