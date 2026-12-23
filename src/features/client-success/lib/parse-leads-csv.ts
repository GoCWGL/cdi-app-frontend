import { monthBucket, parseLeadMonth } from "@/features/leads/lib/lead-month";
import { csvCell, parseCsv } from "@/utils/csv";
import { businessConnects, leadSources, leadStages, leadStatuses, offices, type LeadImportRow } from "@/features/leads/types";

/**
 * Header aliases accepted in an import file, mapped to LeadImportRow fields.
 * Headers are compared lower-cased with spaces, slashes and quotes squeezed out,
 * so "Contact / Lead Name" and "Month 2026" match as written in the lead sheet.
 */
const aliases: Record<keyof LeadImportRow, string[]> = {
  office: ["office", "location", "clinic"],
  month: ["month", "date"],
  name: ["contactleadname", "leadname", "contactname", "name", "fullname", "lead", "contact", "patient"],
  channel: ["businessconnect", "channel", "contactmethod", "connect"],
  phone: ["contactnumber", "phone", "phonenumber", "mobile", "cell", "number"],
  email: ["email", "emailaddress", "e-mail"],
  status: ["status", "leadstatus"],
  stage: ["stage", "leadstage"],
  source: ["source", "leadsource"],
  notes: ["notes", "note", "comments", "details"],
  address: ["address", "businessaddress", "companyaddress", "streetaddress", "street", "address1", "addressline1"],
  city: ["city", "town", "businesscity"],
  state: ["state", "province", "stateprovince", "region", "businessstate"],
  country: ["country", "businesscountry"],
  code: ["code", "leadcode", "contactcode"],
};

/** Columns from the lead sheet that are worked out, not imported. */
const derivedColumns = ["total"];

const headerKey = (h: string) => h.trim().toLowerCase().replace(/[\s/'’"_.]/g, "");

/** A year in the month column's header ("Month 2026", "Month '26") applies to cells that only name a month. */
const MONTH_HEADER = /^month(\d{4}|\d{2})$/;

export type ParsedLeads = {
  rows: LeadImportRow[];
  /** Rows without a name; they will be skipped. */
  missingName: number;
  /** Rows whose month can't be read; they will be skipped. */
  badMonth?: number;
  /** The template's "Example — …" sample rows; they will be skipped. */
  examples?: number;
  /** Header names we could not map. */
  ignoredColumns: string[];
  error?: string;
};

export function parseLeadsCsv(text: string): ParsedLeads {
  const table = parseCsv(text.replace(/^﻿/, ""));
  if (table.length < 2) return { rows: [], missingName: 0, ignoredColumns: [], error: "Add a header row and at least one lead." };

  let monthsFrom = new Date();
  const header = table[0].map((cell) => {
    const key = headerKey(cell);
    const year = key.match(MONTH_HEADER)?.[1];
    if (!year) return key;
    monthsFrom = new Date(Date.UTC(year.length === 2 ? 2000 + Number(year) : Number(year), 0, 1));
    return "month";
  });
  const index: Partial<Record<keyof LeadImportRow, number>> = {};
  const ignoredColumns: string[] = [];
  header.forEach((h, i) => {
    const field = (Object.keys(aliases) as (keyof LeadImportRow)[]).find((key) => aliases[key].includes(h));
    if (field && index[field] === undefined) index[field] = i;
    else if (h && !derivedColumns.includes(h)) ignoredColumns.push(table[0][i].trim());
  });
  if (index.name === undefined)
    return { rows: [], missingName: 0, ignoredColumns, error: "No “Contact / Lead Name” column found. Download the template to see the expected columns." };

  let missingName = 0;
  let badMonth = 0;
  let examples = 0;
  const rows: LeadImportRow[] = [];
  for (const cells of table.slice(1)) {
    const get = (field: keyof LeadImportRow) => (index[field] === undefined ? "" : (cells[index[field]] ?? "").trim());
    const name = get("name");
    if (!name) {
      missingName++;
      continue;
    }
    if (EXAMPLE.test(name)) {
      examples++;
      continue;
    }
    const monthCell = get("month");
    const month = monthCell ? parseLeadMonth(monthCell, monthsFrom) : "";
    if (month === null) {
      badMonth++;
      continue;
    }
    rows.push({
      office: get("office"),
      month,
      name,
      channel: get("channel"),
      phone: get("phone"),
      email: get("email"),
      status: get("status"),
      stage: get("stage"),
      source: get("source"),
      notes: get("notes"),
      address: get("address"),
      city: get("city"),
      state: get("state"),
      country: get("country"),
      code: get("code"),
    });
  }
  if (rows.length === 0 && examples > 0) {
    return { rows, missingName, badMonth, examples, ignoredColumns, error: "Only the template’s example rows are here. Replace them with your leads." };
  }
  return { rows, missingName, badMonth, examples, ignoredColumns };
}

/** Rows named like this in the template are samples: the import skips them, so a template left as-is adds nothing. */
const EXAMPLE = /^example\b/i;

/** The lead sheet's columns in its order (without Total), then the optional ones only the CRM has. */
export const leadsCsvColumns = [
  "Month",
  "Code",
  "Contact / Lead Name",
  "Business Connect",
  "Contact Number",
  "Email",
  "Address",
  "Stage",
  "Source",
  "Notes",
  "Office",
  "Status",
  "City",
  "State",
  "Country",
] as const;


/**
 * The downloadable import template: the lead sheet's columns and two sample
 * rows for this month, using the same values as the Add leads form.
 */
export function buildLeadsCsvTemplate(month = monthBucket()): string {
  const rows = [
    [month, "A-101", "Example — Jane Doe", "In person", "(503) 555-0100", "jane.doe@example.com", "123 Main St, Suite 4, 97201", "Inquiry", "Community event", "Met at the health fair, wants a cleaning. Delete this row.", offices[0], "New", "Portland", "Oregon", "United States"],
    [month, "A-102", "Example — John Roe", "Phone call", "(503) 555-0101", "john.roe@example.com", "", "Follow-up", "Referral partner", "Referred by a partner gym. Delete this row.", offices[1], "Contacted", "", "", ""],
  ];
  // Leading BOM so Excel opens it as UTF-8 (keeps the em dash and curly quotes intact).
  return "﻿" + [leadsCsvColumns, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/** Allowed values shown next to the upload box. */
export const leadsCsvAllowedValues = [
  { column: "Office", values: offices },
  { column: "Business Connect", values: businessConnects },
  { column: "Status", values: leadStatuses },
  { column: "Stage", values: leadStages },
  { column: "Source", values: leadSources },
];
