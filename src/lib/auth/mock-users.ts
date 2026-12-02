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

const users: MockUser[] = [
  {
    id: "u-admin-1",
    email: "admin@gocwgl.test",
    password: "admin-demo-2026",
    name: "Alex Rivera",
    role: "admin",
  },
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

export function findUserByCredentials(email: string, password: string): Omit<MockUser, "password"> | null {
  const user = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) return null;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password: _omit, ...safe } = user;
  return safe;
}
