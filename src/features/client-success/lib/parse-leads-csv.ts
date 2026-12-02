import type { LeadImportRow } from "@/features/leads";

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

/** Header aliases accepted in an import file, mapped to LeadImportRow fields. */
const aliases: Record<keyof LeadImportRow, string[]> = {
  name: ["name", "full name", "lead", "lead name", "contact", "patient"],
  email: ["email", "email address", "e-mail"],
  phone: ["phone", "phone number", "mobile", "cell"],
  source: ["source", "lead source"],
  office: ["office", "location", "clinic"],
  channel: ["channel", "contact method"],
  notes: ["notes", "note", "comments", "details"],
};

export type ParsedLeads = {
  rows: LeadImportRow[];
  /** Rows without a name; they will be skipped. */
  missingName: number;
  /** Header names we could not map. */
  ignoredColumns: string[];
  error?: string;
};

export function parseLeadsCsv(text: string): ParsedLeads {
  const table = parseCsv(text.replace(/^﻿/, ""));
  if (table.length < 2) return { rows: [], missingName: 0, ignoredColumns: [], error: "Add a header row and at least one lead." };

  const header = table[0].map((h) => h.trim().toLowerCase());
  const index: Partial<Record<keyof LeadImportRow, number>> = {};
  const ignoredColumns: string[] = [];
  header.forEach((h, i) => {
    const field = (Object.keys(aliases) as (keyof LeadImportRow)[]).find((key) => aliases[key].includes(h));
    if (field && index[field] === undefined) index[field] = i;
    else if (h) ignoredColumns.push(table[0][i].trim());
  });
  if (index.name === undefined) return { rows: [], missingName: 0, ignoredColumns, error: "No “Name” column found. Download the template to see the expected columns." };

  let missingName = 0;
  const rows: LeadImportRow[] = [];
  for (const cells of table.slice(1)) {
    const get = (field: keyof LeadImportRow) => (index[field] === undefined ? "" : (cells[index[field]] ?? "").trim());
    const name = get("name");
    if (!name) {
      missingName++;
      continue;
    }
    rows.push({ name, email: get("email"), phone: get("phone"), source: get("source"), office: get("office"), channel: get("channel"), notes: get("notes") });
  }
  return { rows, missingName, ignoredColumns };
}

export const leadsCsvTemplate = [
  "Name,Email,Phone,Source,Office,Channel,Notes",
  'Jane Doe,jane.doe@example.com,(503) 555-0100,Community event,Downtown,In person,"Met at the winter health fair, wants a cleaning"',
  "John Roe,john.roe@example.com,(503) 555-0101,Referral partner,Westside,Phone call,Referred by CoreFit Gym",
].join("\n");
