// Every route path in one place. Use these instead of string literals.

/** Paths of a client portal mounted at `base` (the client's own or an admin's view of it). */
export function portalRoutes(base: string) {
  return {
    dashboard: base,
    leads: `${base}/leads`,
    announcements: `${base}/announcements`,
    marketing: `${base}/marketing`,
    graphicsApproval: `${base}/graphics-approval`,
    socialMedia: `${base}/social-media`,
    socialAccounts: `${base}/social-accounts`,
    integrations: `${base}/integrations`,
    memberships: `${base}/memberships`,
    settings: `${base}/settings`,
    profile: `${base}/profile`,
  } as const;
}

export type PortalRoutes = ReturnType<typeof portalRoutes>;

/**
 * An admin's full profile of one client: an overview, then every page of the
 * client's portal as tabs. `dashboard` is the portal home the client sees.
 */
export function clientProfileRoutes(clientId: string) {
  const base = `/admin/clients/${encodeURIComponent(clientId)}`;
  return { ...portalRoutes(base), overview: base, dashboard: `${base}/dashboard` } as const;
}

export const routes = {
  home: "/",
  login: "/login",
  packages: "/packages",
  unsubscribe: "/unsubscribe",
  admin: {
    dashboard: "/admin",
    notifications: "/admin/notifications",
    contacts: "/admin/contacts",
    clients: "/admin/clients",
    profile: "/admin/profile",
    onboarding: "/admin/onboarding",
    clientProgress: "/admin/client-progress",
    mediaLibrary: "/admin/media-library",
    tasks: "/admin/tasks",
    calendar: "/admin/calendar",
    forms: "/admin/forms",
    formSubmissions: "/admin/forms/submissions",
    tags: "/admin/tags",
    graphicsApproval: "/admin/graphics-approval",
    website: "/admin/website",
    documents: "/admin/documents",
    emailCampaigns: "/admin/email-campaigns",
    emailCampaign: (campaignId: string) => `/admin/email-campaigns/${encodeURIComponent(campaignId)}`,
    messages: "/admin/messages",
    automations: "/admin/automations",
    products: "/admin/products",
    invoices: "/admin/invoices",
    financeOverview: "/admin/finance",
    transactions: "/admin/transactions",
    team: "/admin/team",
    roles: "/admin/roles",
    integrations: "/admin/integrations",
    settings: "/admin/settings",
    /** An admin's full profile of a client, with every portal page as a tab. */
    clientProfile: clientProfileRoutes,
    /** An admin viewing a client's portal exactly as the client sees it. */
    clientPortal: (clientId: string) => portalRoutes(`/admin/clients/${encodeURIComponent(clientId)}/portal`),
  },
  client: portalRoutes("/client"),
  api: {
    login: "/api/auth/login",
    logout: "/api/auth/logout",
    /** Clears an expired or revoked session and opens the sign-in page. */
    signout: "/api/auth/signout",
  },
} as const;
