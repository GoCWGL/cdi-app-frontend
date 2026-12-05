import { serverGet } from "@/lib/api/server";

/** A Champion staff account, as the CRM Server returns it (Super Admins only). */
export type StaffMember = {
  id: string;
  name: string;
  email: string;
  title: string;
  role: "Super Admin" | "Admin";
  /** Feature ids this member can use; every feature for a Super Admin. */
  permissions: string[];
  status: "Active" | "Invited" | "Inactive";
  lastActive: string | null;
};

export async function getTeamMembers(): Promise<StaffMember[]> {
  return serverGet<StaffMember[]>("/team");
}
