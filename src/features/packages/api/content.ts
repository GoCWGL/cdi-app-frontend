import type { PackagesData } from "../types";

// Package copy from the design. Move to a CMS or the CRM Server when ready.

export const packagesContent: PackagesData = {
  contactEmail: "support@championdentists.com",
  plans: [
    {
      id: "growth",
      name: "Growth",
      tagline: "Business Growth CRM",
      startingPrice: "$8,500",
      featured: false,
      description:
        "A complete, polished CRM for established businesses to run leads, clients, pipeline, appointments and daily operations.",
      bestFor:
        "Independent business, executive and online coaches; consultants; small coaching companies and consulting firms.",
      cta: "Start with Growth",
      features: [
        "Dashboard, leads, contacts, companies, pipeline and deals",
        "Clients, onboarding, programs, sessions and client progress",
        "Course sales pages, pricing and registration forms",
        "Tasks, calendar, forms, pages and documents",
        "Email campaigns and standard automations",
        "Products, invoices and payment tracking",
        "Standard reports, roles, integrations and branding",
      ],
    },
    {
      id: "premium",
      name: "Premium",
      tagline: "Advanced Business CRM",
      startingPrice: "$15,000+",
      featured: true,
      description:
        "A deeply customized platform for complex operations: advanced automation, learning management, custom modules and workflows.",
      bestFor:
        "Established coaching companies, growing consulting firms, multi-coach teams, and businesses selling courses or memberships.",
      cta: "Scope a Premium build",
      features: [
        "Everything in Growth",
        "Custom CRM modules and advanced record relationships",
        "Full course, lesson and student management with progress tracking",
        "Multi-step automations with conditions and branching",
        "Subscriptions, recurring payments and custom invoicing",
        "Custom dashboards, KPIs and forecasting",
        "Granular permissions, audit and dedicated training",
      ],
    },
  ],
  comparison: [
    ["Modern CRM dashboard", "Included", "Included"],
    ["Leads and contacts", "Included", "Included"],
    ["Sales pipeline", "Standard", "Advanced"],
    ["Client management", "Included", "Advanced"],
    ["Client onboarding", "Standard", "Advanced"],
    ["Programs & Services", "Included", "Advanced"],
    ["Appointments & Sessions", "Included", "Advanced"],
    ["Client Progress", "Standard", "Advanced"],
    ["Course sales pages", "Included", "Included"],
    ["Full course management", "Not included by default", "Included within scope"],
    ["Student accounts", "Not included by default", "Included within scope"],
    ["Learning progress", "Not included by default", "Included within scope"],
    ["Tasks and calendar", "Included", "Advanced"],
    ["Forms and landing pages", "Standard", "Advanced"],
    ["Email campaigns", "Standard", "Advanced"],
    ["Automations", "Standard", "Advanced"],
    ["Invoices and payments", "Standard", "Advanced"],
    ["Reports and analytics", "Standard", "Custom"],
    ["Custom modules", "Separately quoted", "Included within agreed scope"],
    ["Roles and permissions", "Standard", "Advanced"],
    ["Integrations", "Selected", "Multiple, as scoped"],
    ["Branding", "Included", "Included"],
    ["Training", "Included", "Included"],
  ].map(([capability, growth, premium]) => ({ capability, growth, premium })),
};
