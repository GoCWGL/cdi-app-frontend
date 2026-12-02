import type { ContactsData } from "../types";
import { mockContacts } from "./mock-data";

// TODO(api): replace with apiRequest<Paginated<Contact>>("/contacts", { query }) via lib/api.
export async function getContacts(): Promise<ContactsData> {
  return mockContacts;
}
