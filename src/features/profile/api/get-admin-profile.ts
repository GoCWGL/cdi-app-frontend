import type { Session } from "@/lib/auth/session-token";
import type { ProfileData } from "../types";
import { getMyProfile } from "./get-my-profile";

/** The signed-in staff member's own profile, from the CRM Server. */
export async function getAdminProfile(session: Pick<Session, "staffRole">): Promise<ProfileData> {
  return getMyProfile({ businessName: "Champion Dentists & Doctors", role: session.staffRole ?? "Administrator" });
}
