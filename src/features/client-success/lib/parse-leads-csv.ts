import { parseLeadMonth } from "@/features/leads/lib/lead-month";
import type { LeadImportRow } from "@/features/leads/types";

/** Splits CSV text into rows of cells, honoring quoted fields ("a, b" and "" escapes). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === "," || ch === "\t") {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim()));
}

/**
 * Header aliases accepted in an import file, mapped to LeadImportRow fields.
 * Headers are compared lower-cased with spaces, slashes and quotes squeezed out,
 * so "Contact / Lead Name" and "Month '26" match as written in the lead sheet.
 */
const aliases: Record<keyof LeadImportRow, string[]> = {
  office: ["office", "location", "clinic"],
  month: ["month", "month26", "month2026", "date"],
  name: ["contactleadname", "leadname", "contactname", "name", "fullname", "lead", "contact", "patient"],
  channel: ["businessconnect", "channel", "contactmethod", "connect"],
  phone: ["contactnumber", "phone", "phonenumber", "mobile", "cell", "number"],
  email: ["email", "emailaddress", "e-mail"],
  status: ["status", "leadstatus"],
  stage: ["stage", "leadstage"],
  source: ["source", "leadsource"],
  notes: ["notes", "note", "comments", "details"],
};

/** Columns from the lead sheet that are worked out, not imported. */
const derivedColumns = ["total"];

const headerKey = (h: string) => h.trim().toLowerCase().replace(/[\s/'’"_.]/g, "");

export type ParsedLeads = {
  rows: LeadImportRow[];
  /** Rows without a name; they will be skipped. */
  missingName: number;
  /** Rows whose month can't be read; they will be skipped. */
  badMonth?: number;
  /** Header names we could not map. */
  ignoredColumns: string[];
  error?: string;
};

export function parseLeadsCsv(text: string): ParsedLeads {
  const table = parseCsv(text.replace(/^﻿/, ""));
  if (table.length < 2) return { rows: [], missingName: 0, ignoredColumns: [], error: "Add a header row and at least one lead." };

  const header = table[0].map(headerKey);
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
  const rows: LeadImportRow[] = [];
  for (const cells of table.slice(1)) {
    const get = (field: keyof LeadImportRow) => (index[field] === undefined ? "" : (cells[index[field]] ?? "").trim());
    const name = get("name");
    if (!name) {
      missingName++;
      continue;
    }
    const monthCell = get("month");
    const month = monthCell ? parseLeadMonth(monthCell) : "";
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
    });
  }
  return { rows, missingName, badMonth, ignoredColumns };
}

export const leadsCsvTemplate = [
  "Office,Month '26,Contact / Lead Name,Business Connect,Contact Number,Email,Status,Stage,Source,Notes",
  'Downtown,Nov 2026,Jane Doe,In person,(503) 555-0100,jane.doe@example.com,New,Inquiry,Community event,"Met at the winter health fair, wants a cleaning"',
  "Westside,Nov 2026,John Roe,Phone call,(503) 555-0101,john.roe@example.com,Contacted,Follow-up,Referral partner,Referred by CoreFit Gym",
].join("\n");
