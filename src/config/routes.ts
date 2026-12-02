// Every route path in one place. Use these instead of string literals.

/** Paths of a client portal mounted at `base` (the client's own or an admin's view of it). */
export function portalRoutes(base: string) {
  return {
    dashboard: base,
    leads: `${base}/leads`,
    announcements: `${base}/announcements`,
    memberships: `${base}/memberships`,
    settings: `${base}/settings`,
    profile: `${base}/profile`,
  } as const;
}

export type PortalRoutes = ReturnType<typeof portalRoutes>;

export const routes = {
  home: "/",
  login: "/login",
  packages: "/packages",
  admin: {
    dashboard: "/admin",
    pipeline: "/admin/pipeline",
    contacts: "/admin/contacts",
    clients: "/admin/clients",
    profile: "/admin/profile",
    /** An admin viewing a client's portal exactly as the client sees it. */
    clientPortal: (clientId: string) => portalRoutes(`/admin/clients/${encodeURIComponent(clientId)}/portal`),
  },
  client: portalRoutes("/client"),
  api: {
    login: "/api/auth/login",
    logout: "/api/auth/logout",
  },
} as const;
