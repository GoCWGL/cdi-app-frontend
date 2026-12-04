import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";

export type UsageMeter = {
  label: string;
  used: number;
  /** 0 = unlimited. */
  allowance: number;
  tone: Tone;
};

export type Membership = {
  id: string;
  name: string;
  sub: string;
  price: string;
  icon: IconName;
  tone: Tone;
  items: string[];
  renewal: string;
};

export type InvoiceStatus = "Paid" | "Upcoming";

export type Invoice = {
  number: string;
  date: string;
  description: string;
  amount: string;
  status: InvoiceStatus;
};

export type MembershipsData = {
  /** id matches the active entry in memberships. */
  currentPlan: { id: string; name: string; summary: string };
  facts: { label: string; value: string }[];
  usage: UsageMeter[];
  memberships: Membership[];
  invoices: Invoice[];
  billingEmail: string;
};
