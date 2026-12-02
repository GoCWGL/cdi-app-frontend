import type { MembershipsData } from "../types";

// Sample data from the design. Remove once the API is wired up.
// TODO(pricing): "[Monthly fee]" and "[Fee]" are placeholders still to be set.

export const mockMemberships: MembershipsData = {
  billingEmail: "support@championdentists.com",
  currentPlan: { name: "Growth CRM", summary: "Business Growth CRM · Member since March 2026" },
  facts: [
    { label: "CRM build", value: "Paid in full" },
    { label: "Care plan", value: "Free until Mar 2027" },
    { label: "New features", value: "$100 each after launch" },
  ],
  usage: [
    { label: "Social posts", used: 9, allowance: 12, tone: "primary" },
    { label: "Graphics", used: 5, allowance: 8, tone: "violet" },
    { label: "Revision requests", used: 3, allowance: 0, tone: "teal" },
  ],
  memberships: [
    {
      id: "crm",
      name: "Growth CRM",
      sub: "Custom CRM build",
      price: "From $8,500",
      icon: "dashboard",
      tone: "primary",
      items: ["Lead, pipeline and client management", "Hosted on AWS, branded to your practice", "Unlimited revisions during the build"],
      renewal: "Owned outright · launched May 2026",
    },
    {
      id: "care",
      name: "Care plan",
      sub: "Maintenance & updates",
      price: "$500 / year",
      icon: "shield",
      tone: "success",
      items: ["Security and code updates", "Bug fixes and uptime monitoring", "First year included free"],
      renewal: "First paid renewal: March 2027",
    },
    {
      id: "social",
      name: "Social media & graphics",
      sub: "Done-for-you content",
      price: "[Monthly fee]",
      icon: "megaphoneSmall",
      tone: "violet",
      items: ["12 social posts per month", "8 custom graphics per month", "Facebook, Instagram and LinkedIn posting"],
      renewal: "Renews monthly on the 1st",
    },
  ],
  invoices: [
    { number: "INV-2026-112", date: "Dec 1, 2026", description: "Social media & graphics · December", amount: "[Fee]", status: "Upcoming" },
    { number: "INV-2026-098", date: "Nov 1, 2026", description: "Social media & graphics · November", amount: "[Fee]", status: "Paid" },
    { number: "INV-2026-058", date: "May 4, 2026", description: "Growth CRM build · final payment", amount: "$4,250", status: "Paid" },
    { number: "INV-2026-031", date: "Mar 2, 2026", description: "Growth CRM build · deposit", amount: "$4,250", status: "Paid" },
  ],
};
