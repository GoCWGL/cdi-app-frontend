import { serverGet } from "@/lib/api/server";
import type { DeviceSession, ProfileData } from "../types";
import { TIME_ZONES } from "./profile-defaults";

/** The signed-in user's profile, as the CRM Server's GET /users/me returns it. */
type ApiProfile = {
  id: string;
  email: string;
  name: string;
  firstName: string;
  lastName: string;
  initials: string;
  role: string;
  staffRole: string | null;
  clientId: string | null;
  phone: string;
  jobTitle: string;
  timeZone: string;
  twoFactorEnabled: boolean;
  memberSince: string | null;
};

/** One signed-in device, as GET /auth/sessions returns it. */
type ApiSession = { id: string; userAgent: string; ipAddress: string; createdAt: string; lastUsedAt: string; isCurrent: boolean };

const monthYear = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) : "—";

const lastUsed = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC" }) + " UTC";

/** "MacBook · Chrome"-style label from a browser's user agent. */
function describeDevice(userAgent: string): { device: string; kind: DeviceSession["kind"] } {
  const ua = userAgent.toLowerCase();
  const os = /iphone/.test(ua) ? "iPhone" : /ipad/.test(ua) ? "iPad" : /android/.test(ua) ? "Android" : /mac os x|macintosh/.test(ua) ? "Mac" : /windows/.test(ua) ? "Windows PC" : /linux/.test(ua) ? "Linux" : "Unknown device";
  const browser = /edg\//.test(ua) ? "Edge" : /firefox\//.test(ua) ? "Firefox" : /chrome\//.test(ua) ? "Chrome" : /safari\//.test(ua) ? "Safari" : "";
  return { device: browser ? `${os} · ${browser}` : os, kind: /iphone|android|ipad|mobile/.test(ua) ? "phone" : "laptop" };
}

/**
 * The signed-in user's own profile and signed-in devices, from the CRM Server.
 * businessName and role are what the profile header shows under the name.
 */
export async function getMyProfile(header: { businessName: string; role?: string }): Promise<ProfileData> {
  const [me, sessions] = await Promise.all([serverGet<ApiProfile>("/users/me"), serverGet<ApiSession[]>("/auth/sessions")]);
  return {
    firstName: me.firstName,
    lastName: me.lastName,
    displayName: me.name,
    initials: me.initials,
    role: header.role ?? me.staffRole ?? "",
    businessName: header.businessName,
    email: me.email,
    phone: me.phone,
    jobTitle: me.jobTitle,
    timeZone: me.timeZone,
    timeZones: TIME_ZONES.includes(me.timeZone) || !me.timeZone ? TIME_ZONES : [me.timeZone, ...TIME_ZONES],
    twoFactorEnabled: me.twoFactorEnabled,
    memberSince: monthYear(me.memberSince),
    sessions: sessions.map((s) => ({
      id: s.id,
      ...describeDevice(s.userAgent),
      location: s.ipAddress || "Unknown location",
      lastActive: s.isCurrent ? "This device" : lastUsed(s.lastUsedAt),
      isCurrent: s.isCurrent,
    })),
  };
}
