import { csvCell, parseCsv } from "@/utils/csv";
import type { ContactImportRow, Lifecycle } from "../types";

type Field = Exclude<keyof ContactImportRow, "tags">;

/** Header aliases, compared lower-cased with spaces and punctuation squeezed out. */
const aliases: Record<Field, string[]> = {
  name: ["name", "fullname", "contactname", "contact", "person"],
  email: ["email", "emailaddress", "e-mail"],
  phone: ["phone", "phonenumber", "mobile", "cell", "contactnumber"],
  company: ["company", "business", "organization", "organisation", "practice"],
  role: ["role", "title", "jobtitle", "position"],
  lifecycle: ["lifecycle", "lifecyclestage", "stage", "type"],
  owner: ["owner", "assignedto", "contactowner"],
  source: ["source", "leadsource"],
};
/** Any of these headers holds tags; "Tag 1", "Tag 2"… also count. */
const tagHeader = /^(tags?|labels?|categories|groups?)\d*$/;

const headerKey = (h: string) => h.trim().toLowerCase().replace(/[\s/'’"_.()]/g, "");

export const lifecycles: readonly Lifecycle[] = ["Lead", "Prospect", "Client", "Student", "Former"];
export const contactsCsvColumns = ["Name", "Email", "Phone", "Company", "Role", "Lifecycle", "Owner", "Source", "Tags"];

const MAX_TAGS = 20;
const TAG_MAX_LENGTH = 40;

/**
 * Tags from a row's tag cells: "VIP; Webinar", "VIP | Webinar" or "VIP, Webinar".
 * Trimmed and de-duplicated without regard to case (first spelling wins).
 */
export function splitTags(cells: string[]): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const cell of cells) {
    for (const raw of cell.split(/[;|,\n]/)) {
      const tag = raw.replace(/\s+/g, " ").trim().slice(0, TAG_MAX_LENGTH);
      if (tag && !seen.has(tag.toLowerCase())) {
        seen.add(tag.toLowerCase());
        tags.push(tag);
      }
    }
  }
  return tags.slice(0, MAX_TAGS);
}

export type ParsedContacts = {
  rows: ContactImportRow[];
  /** Rows without a name; they will be skipped. */
  missingName: number;
  /** Every distinct tag in the file. */
  tags: string[];
  ignoredColumns: string[];
  error?: string;
};

export function parseContactsCsv(text: string): ParsedContacts {
  const table = parseCsv(text.replace(/^﻿/, ""));
  const empty = (error: string): ParsedContacts => ({ rows: [], missingName: 0, tags: [], ignoredColumns: [], error });
  if (table.length < 2) return empty("Add a header row and at least one contact.");

  const header = table[0].map(headerKey);
  const columns: Partial<Record<Field, number>> = {};
  const tagColumns: number[] = [];
  const ignoredColumns: string[] = [];
  header.forEach((key, i) => {
    const field = (Object.keys(aliases) as Field[]).find((f) => columns[f] === undefined && aliases[f].includes(key));
    if (field) columns[field] = i;
    else if (tagHeader.test(key)) tagColumns.push(i);
    else if (key) ignoredColumns.push(table[0][i].trim());
  });
  if (columns.name === undefined) return empty("The file needs a “Name” column.");

  const cell = (row: string[], i: number | undefined) => (i === undefined ? "" : (row[i] ?? "").trim());
  const rows: ContactImportRow[] = [];
  let missingName = 0;
  for (const row of table.slice(1)) {
    const name = cell(row, columns.name);
    if (!name) {
      missingName++;
      continue;
    }
    const lifecycle = cell(row, columns.lifecycle);
    rows.push({
      name,
      email: cell(row, columns.email),
      phone: cell(row, columns.phone),
      company: cell(row, columns.company),
      role: cell(row, columns.role),
      lifecycle: lifecycles.find((l) => l.toLowerCase() === lifecycle.toLowerCase()) ?? "Lead",
      owner: cell(row, columns.owner),
      source: cell(row, columns.source),
      tags: splitTags(tagColumns.map((i) => cell(row, i))),
    });
  }
  return { rows, missingName, tags: splitTags(rows.flatMap((r) => r.tags)), ignoredColumns };
}

export function buildContactsCsvTemplate(): string {
  const rows = [
    contactsCsvColumns,
    ["Jane Doe", "jane.doe@example.com", "(503) 555-0100", "Example Dental", "Office manager", "Lead", "", "Health fair", "VIP; Health fair"],
  ];
  return "﻿" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
