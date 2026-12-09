// Who may open which admin page. Pure (no server APIs), so proxy.ts, Server
// Components and the sidebar share one rule. The CRM Server enforces the same
// features on every request; this only keeps people out of pages they can't use.

/** Areas a Super Admin can assign to an Admin (the CRM Server's feature ids). */
export const features = [
  { id: "clients", label: "Clients" },
  { id: "products", label: "Products & Packages" },
  { id: "leads", label: "Leads" },
  { id: "client_progress", label: "Client Progress" },
  { id: "social_posts", label: "Graphics Approval & Social Media" },
  { id: "media", label: "Media Library" },
  { id: "billing", label: "Invoices & Payments" },
  { id: "tasks", label: "Tasks" },
] as const;

export type Feature = (typeof features)[number]["id"];

export const SUPER_ADMIN = "Super Admin";

export type Access = { staffRole?: string; permissions?: readonly string[] };

export const isSuperAdmin = (access: Access) => access.staffRole === SUPER_ADMIN;

export const can = (access: Access, feature: Feature) => isSuperAdmin(access) || !!access.permissions?.includes(feature);

/** Pages every admin can open. */
const OPEN = new Set(["/admin", "/admin/notifications", "/admin/profile"]);

const PAGES: [prefix: string, needs: Feature[]][] = [
  ["/admin/products", ["products"]],
  ["/admin/invoices", ["billing"]],
  ["/admin/finance", ["billing"]],
  ["/admin/transactions", ["billing"]],
  ["/admin/client-progress", ["client_progress"]],
  ["/admin/graphics-approval", ["social_posts"]],
  ["/admin/media-library", ["media"]],
  ["/admin/tasks", ["tasks"]],
];

/** Tabs of a client's profile (and an admin's view of their portal) and the extra feature each needs. */
const CLIENT_TABS: Record<string, Feature> = {
  leads: "leads",
  "graphics-approval": "social_posts",
  "social-media": "social_posts",
  "social-accounts": "social_posts",
  integrations: "social_posts",
  marketing: "media",
  memberships: "billing",
};

/**
 * The features an admin page needs, or "super" for pages only a Super Admin
 * may open. Anything not listed is Super Admin only (deny by default).
 */
export function pageNeeds(pathname: string): Feature[] | "super" {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (OPEN.has(path)) return [];
  if (path === "/admin/clients" || path.startsWith("/admin/clients/")) {
    const tab = path.split("/").filter(Boolean).at(-1) ?? "";
    return CLIENT_TABS[tab] ? ["clients", CLIENT_TABS[tab]] : ["clients"];
  }
  const page = PAGES.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return page ? page[1] : "super";
}

export function canOpen(access: Access, pathname: string): boolean {
  if (isSuperAdmin(access)) return true;
  const needs = pageNeeds(pathname);
  return needs !== "super" && needs.every((f) => can(access, f));
}
