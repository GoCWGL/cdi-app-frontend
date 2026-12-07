import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { requireApiBaseUrl } from "@/config/env";
import { ACCESS_COOKIE } from "@/lib/auth/backend-auth";
import { isSafeId } from "@/lib/auth/session";

// GET /api/social-media/:postId/media — a social media post's image or video,
// fetched from the CRM Server as the signed-in user (who checks access).
// Answers Range requests so videos can seek (Safari needs this to play at all).

const notFound = () => new Response("Not found", { status: 404 });

export async function GET(request: NextRequest, { params }: RouteContext<"/api/social-media/[postId]/media">) {
  const { postId } = await params;
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token || !isSafeId(postId)) return notFound();

  const url = new URL(`social-media/${encodeURIComponent(postId)}/media`, requireApiBaseUrl().replace(/\/?$/, "/"));
  const upstream = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }).catch(() => null);
  if (!upstream?.ok) return notFound();

  const type = upstream.headers.get("content-type") ?? "";
  if (!/^(image\/(png|jpeg|gif|webp)|video\/(mp4|quicktime|webm))$/.test(type)) return notFound();

  const data = new Uint8Array(await upstream.arrayBuffer());
  const headers: Record<string, string> = {
    "Content-Type": type,
    "Content-Disposition": "inline",
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };

  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] || range[2])) {
    const size = data.length;
    const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
    return new Response(data.slice(start, end + 1), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new Response(data, { headers: { ...headers, "Content-Length": String(data.length) } });
}
