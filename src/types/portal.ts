/**
 * Which client portal a screen renders: the client whose data to load and
 * where the portal is mounted (/client for the client, /admin/clients/:id/portal
 * for an admin viewing it).
 */
export type PortalScope = {
  clientId: string;
  basePath: string;
};
