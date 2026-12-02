// TODO(api): replace with Zod schemas inferred from the CRM Server's
// Pydantic models once the workspace endpoints are confirmed.

export type Plan = "Growth" | "Premium";

/** The admin CRM workspace Champion Dentists & Doctors staff work in. */
export type Workspace = {
  name: string;
  initials: string;
  plan: Plan;
};
