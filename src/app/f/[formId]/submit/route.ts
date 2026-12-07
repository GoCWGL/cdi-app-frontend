import { NextResponse, type NextRequest } from "next/server";
import { submitPublicForm } from "@/features/forms/api/public-form";
import { TRAP_FIELD } from "@/features/forms/lib/embed-code";

// POST /f/{formId}/submit — where embedded forms post. Public (no sign-in):
// the CRM Server checks the form is Live, validates the answers, rate-limits
// and saves the person as a contact.
//
// A plain HTML form post gets a 303 to the thank-you page (or back to the form
// with the problem). A fetch() asking for JSON gets JSON, from any site (no
// cookies are involved, so allowing every origin is safe).

const MAX_VALUES = 60;
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Accept" };

type Values = Record<string, string | string[]>;

async function readBody(request: NextRequest): Promise<Values | null> {
  const type = request.headers.get("content-type")?.toLowerCase() ?? "";
  try {
    if (type.startsWith("application/json")) {
      const body = (await request.json()) as unknown;
      if (!body || typeof body !== "object" || Array.isArray(body)) return null;
      const out: Values = {};
      for (const [k, v] of Object.entries(body)) {
        if (typeof v === "string" || typeof v === "number" || typeof v === "boolean") out[k] = String(v);
        else if (Array.isArray(v)) out[k] = v.filter((x) => typeof x === "string" || typeof x === "number").map(String);
      }
      return out;
    }
    if (type.startsWith("application/x-www-form-urlencoded") || type.startsWith("multipart/form-data")) {
      const data = await request.formData();
      // Check boxes send one entry per ticked choice: keep them all.
      const out: Values = {};
      for (const k of new Set(data.keys())) {
        const all = data.getAll(k).filter((v): v is string => typeof v === "string");
        out[k] = all.length > 1 ? all : (all[0] ?? "");
      }
      return out;
    }
  } catch {
    return null;
  }
  return null;
}

export function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: cors });
}

export async function POST(request: NextRequest, ctx: RouteContext<"/f/[formId]/submit">) {
  const { formId } = await ctx.params;
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  const body = await readBody(request);

  const formPage = new URL(`/f/${encodeURIComponent(formId)}`, request.url);
  if (request.nextUrl.searchParams.get("embed") === "1") formPage.searchParams.set("embed", "1");

  if (!body) {
    const message = "Send the form’s answers as a form post or JSON.";
    return wantsJson
      ? NextResponse.json({ ok: false, error: message }, { status: 415, headers: cors })
      : NextResponse.redirect(withParam(formPage, "error", message), 303);
  }

  const trapValue = body[TRAP_FIELD] ?? "";
  const trap = Array.isArray(trapValue) ? trapValue.join("") : trapValue;
  const values = Object.fromEntries(
    Object.entries(body)
      .filter(([k]) => !k.toLowerCase().startsWith("cdi_"))
      .slice(0, MAX_VALUES)
      .map(([k, v]) => [k.slice(0, 64), Array.isArray(v) ? v.slice(0, 30).map((x) => x.slice(0, 200)) : v.slice(0, 5000)]),
  );
  const result = await submitPublicForm(formId, values, trap, request.headers);

  if (wantsJson) {
    return result.ok
      ? NextResponse.json({ ok: true, message: result.successMessage, redirectUrl: result.redirectUrl || null }, { headers: cors })
      : NextResponse.json(
          { ok: false, error: result.message, fieldErrors: result.fieldErrors },
          { status: result.status, headers: { ...cors, ...(result.retryAfter ? { "Retry-After": result.retryAfter } : {}) } },
        );
  }
  if (result.ok) {
    return NextResponse.redirect(result.redirectUrl ? new URL(result.redirectUrl) : withParam(formPage, "sent", "1"), 303);
  }
  return NextResponse.redirect(withParam(formPage, "error", result.message), 303);
}

function withParam(url: URL, key: string, value: string): URL {
  const next = new URL(url);
  next.searchParams.set(key, value.slice(0, 300));
  return next;
}
