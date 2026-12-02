import type { Session } from "@/lib/auth/session-token";
import { initials } from "@/utils/format/text";
import type { ProfileData } from "../types";
import { mockProfile } from "./mock-data";

// TODO(api): replace with apiRequest<ProfileData>("/me") via lib/api.
// Until then the name comes from the session and the rest is sample data.
export async function getAdminProfile(session: Pick<Session, "name">): Promise<ProfileData> {
  const [firstName = "", ...rest] = session.name.replace(/^(Dr|Mr|Mrs|Ms)\.\s+/, "").split(/\s+/);
  return {
    ...mockProfile,
    firstName,
    lastName: rest.join(" "),
    displayName: session.name,
    initials: initials(session.name),
    role: "Administrator",
    businessName: "Champion Dentists & Doctors",
    email: "",
    phone: "",
    jobTitle: "Administrator",
    twoFactorEnabled: false,
    memberSince: "Jan 2026",
  };
}
