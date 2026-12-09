import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { requireApiBaseUrl } from "@/config/env";
import { ACCESS_COOKIE } from "@/lib/auth/backend-auth";
import { isSafeId } from "@/lib/auth/session";

// GET /api/tasks/:taskId/comments/:commentId/images/:imageId — a picture on a task
// comment, fetched from the CRM Server as the signed-in admin (who checks access).

const notFound = () => new Response("Not found", { status: 404 });

export async function GET(_request: NextRequest, { params }: RouteContext<"/api/tasks/[taskId]/comments/[commentId]/images/[imageId]">) {
  const { taskId, commentId, imageId } = await params;
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;
  if (!token || ![taskId, commentId, imageId].every(isSafeId)) return notFound();

  const path = `tasks/${encodeURIComponent(taskId)}/comments/${encodeURIComponent(commentId)}/images/${encodeURIComponent(imageId)}`;
  const upstream = await fetch(new URL(path, requireApiBaseUrl().replace(/\/?$/, "/")), {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  }).catch(() => null);
  if (!upstream?.ok) return notFound();

  const type = upstream.headers.get("content-type") ?? "";
  if (!/^image\/(png|jpeg|gif|webp)$/.test(type)) return notFound();

  const data = new Uint8Array(await upstream.arrayBuffer());
  return new Response(data, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": "inline",
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      "Content-Length": String(data.length),
    },
  });
}
