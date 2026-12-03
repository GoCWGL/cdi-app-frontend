import type { Role } from "./session-token";

// TEMPORARY test accounts until the CRM Server's auth endpoints exist.
// Server-only: never import this from a Client Component.
// TODO(auth): delete this file and call the CRM Server's login endpoint from
// app/api/auth/login/route.ts instead.

type MockUser = {
  id: string;
  email: string;
  password: string;
  name: string;
  role: Role;
  clientId?: string;
};

// The admin login comes from ADMIN_EMAIL / ADMIN_PASSWORD (set in .env.local,
// never committed). With either missing, there is no admin account.
function adminFromEnv(): MockUser[] {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password) return [];
  return [{ id: "u-admin-1", email, password, name: "Champion Admin", role: "admin" }];
}

const users: MockUser[] = [
  ...adminFromEnv(),
  {
    id: "u-client-1",
    email: "dana@lakeviewdental.test",
    password: "client-demo-2026",
    name: "Dr. Dana Reyes",
    role: "client",
    clientId: "lakeview-dental",
  },
  {
    id: "u-client-2",
    email: "sam@northpeakphysio.test",
    password: "client-demo-2026",
    name: "Sam Patel",
    role: "client",
    clientId: "northpeak-physio",
  },
];

// Portal logins an admin created with "Send portal login" (kept across dev
// reloads, lost on restart). TODO(auth): the CRM Server creates these instead.
const globalStore = globalThis as typeof globalThis & { __portalLogins?: MockUser[] };
const addedUsers: MockUser[] = (globalStore.__portalLogins ??= []);

const allUsers = () => [...users, ...addedUsers];

export function findUserByCredentials(email: string, password: string): Omit<MockUser, "password"> | null {
  const user = allUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _omit, ...safe } = user;
  return safe;
}

/** The portal sign-in email for a client account, or null when it has no login yet. */
export function findClientLoginEmail(clientId: string): string | null {
  return allUsers().find((u) => u.role === "client" && u.clientId === clientId)?.email ?? null;
}

/** False when the email already signs in to a different account. */
export function isLoginEmailFree(clientId: string, email: string): boolean {
  const owner = allUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  return !owner || owner.clientId === clientId;
}

/**
 * Creates the client's portal login, or resets its password when it already
 * has one, so a resent email always carries a password that works.
 * Returns false when the email already belongs to someone else.
 */
export function upsertClientLogin(login: { clientId: string; email: string; name: string; password: string }): boolean {
  const email = login.email.trim().toLowerCase();
  if (!isLoginEmailFree(login.clientId, email)) return false;

  const existing = allUsers().find((u) => u.role === "client" && u.clientId === login.clientId);
  if (existing) {
    existing.email = email;
    existing.password = login.password;
    existing.name = login.name;
    return true;
  }
  addedUsers.push({ id: `u-client-${login.clientId}`, email, password: login.password, name: login.name, role: "client", clientId: login.clientId });
  return true;
}
