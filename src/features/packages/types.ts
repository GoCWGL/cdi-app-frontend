export type PackagePlan = {
  id: "growth" | "premium";
  name: string;
  tagline: string;
  startingPrice: string;
  featured: boolean;
  description: string;
  bestFor: string;
  cta: string;
  features: string[];
};

export type CapabilityRow = {
  capability: string;
  growth: string;
  premium: string;
};

export type PackagesData = {
  plans: PackagePlan[];
  comparison: CapabilityRow[];
  contactEmail: string;
};
