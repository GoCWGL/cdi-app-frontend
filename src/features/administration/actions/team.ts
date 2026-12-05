"use server";

import { revalidatePath } from "next/cache";
import { routes } from "@/config/routes";
import { runAction, serverApi } from "@/lib/api/server";
import { authorizeAdmin, FORBIDDEN, isSafeId } from "@/lib/auth/session";

// The CRM Server only lets a Super Admin change the team, and keeps at least
// one active Super Admin. A member's new features apply on their next request.

export type TeamMemberInput = { name: string; email: string; title: string; role: string; permissions: string[] };
export type TeamResult = { ok: true; email: string } | { ok: false; error: string };

const roleOf = (role: string) => (role === "Super Admin" ? "Super Admin" : "Admin");
const featuresOf = (role: string, permissions: unknown) =>
  roleOf(role) === "Super Admin" || !Array.isArray(permissions) ? [] : permissions.filter((p): p is string => typeof p === "string");

/** Super Admin only: adds a Super Admin or an Admin and emails them a temporary password. */
export async function inviteTeamMember(input: TeamMemberInput): Promise<TeamResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  const res = await runAction(() =>
    serverApi<{ email: string }>("/team", {
      method: "POST",
      body: {
        name: input?.name ?? "",
        email: input?.email ?? "",
        title: input?.title ?? "",
        role: roleOf(input?.role),
        permissions: featuresOf(input?.role, input?.permissions),
      },
    }),
  );
  if (!res.ok) return res;
  revalidatePath(routes.admin.team);
  return { ok: true, email: res.value.email };
}

/** Super Admin only: changes a member's role, features or whether they can sign in. */
export async function updateTeamMember(
  id: string,
  input: { role: string; permissions: string[]; isActive: boolean },
): Promise<TeamResult> {
  if (!(await authorizeAdmin("super"))) return { ok: false, error: FORBIDDEN };
  if (!isSafeId(id)) return { ok: false, error: "That record wasn’t found." };
  const res = await runAction(() =>
    serverApi<{ email: string }>(`/team/${encodeURIComponent(String(id))}`, {
      method: "PATCH",
      body: { role: roleOf(input?.role), permissions: featuresOf(input?.role, input?.permissions), isActive: Boolean(input?.isActive) },
    }),
  );
  if (!res.ok) return res;
  revalidatePath(routes.admin.team);
  return { ok: true, email: res.value.email };
}
