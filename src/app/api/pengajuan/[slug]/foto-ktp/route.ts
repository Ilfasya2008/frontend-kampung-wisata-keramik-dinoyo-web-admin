import { NextResponse } from "next/server";
import { authFetch, getSessionToken } from "@/lib/dal";
import { isValidSlug } from "@/lib/validation/upload";

const STATUS_TEXT: Record<number, string> = {
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not found",
  429: "Too many requests",
};

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isValidSlug(slug)) return new NextResponse("Invalid slug", { status: 400 });
  if (!(await getSessionToken())) return new NextResponse("Unauthorized", { status: 401 });

  const response = await authFetch(`/pengajuan/${encodeURIComponent(slug)}/foto-ktp`, { cache: "no-store" });
  if (!response.ok) return new NextResponse(STATUS_TEXT[response.status] ?? "Upstream error", { status: response.status });

  return new NextResponse(response.body, {
    status: 200,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
