"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FilterButton } from "@/components/ui/FilterButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { SearchField } from "@/components/ui/SearchField";
import { avatarTone } from "@/components/ui/tone";
import { Table } from "@/components/ui/Table";
import { UnderlineTabs } from "@/components/ui/UnderlineTabs";
import { cx } from "@/utils/cx";
import { Modal } from "@/components/ui/Modal";
import { routes } from "@/config/routes";
import { ClientFormModal } from "@/features/clients/components/ClientFormModal";
import type { ClientInput, ClientResult } from "@/features/clients/types";
import { lifecycleTone, scoreColor } from "../lifecycle-tone";
import type { Contact, ContactView } from "../types";
import { ContactProfile } from "./ContactProfile";
import styles from "./ContactsWorkspace.module.scss";

const filters = ["Lifecycle", "Owner", "Tags", "Source"];

type ContactsWorkspaceProps = {
  views: ContactView[];
  contacts: Contact[];
  total: string;
  /** Package choices for the convert-to-client form. */
  plans: { value: string; label: string }[];
  onAddClient: (input: ClientInput) => Promise<ClientResult>;
};

/** Saved-view tabs, contacts table with selection, and a profile popup opened from a contact's name. */
export function ContactsWorkspace({ views, contacts: loaded, total, plans, onAddClient }: ContactsWorkspaceProps) {
  const [viewId, setViewId] = useState<ContactView["id"]>("all");
  const [openId, setOpenId] = useState<string>();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [converting, setConverting] = useState(false);
  // Contacts converted this visit, by contact id → new client id.
  // TODO(api): the contacts API should set the lifecycle once conversion is server-side.
  const [converted, setConverted] = useState<Record<string, string>>({});

  const contacts = loaded.map((c) => (converted[c.id] ? { ...c, lifecycle: "Client" as const } : c));

  const view = views.find((v) => v.id === viewId) ?? views[0];
  const rows = contacts
    .map((contact, index) => ({ contact, tone: avatarTone(index) }))
    .filter(({ contact }) => !view.lifecycle || contact.lifecycle === view.lifecycle);
  const openIndex = contacts.findIndex((c) => c.id === openId);
  const open = openIndex >= 0 ? contacts[openIndex] : undefined;
  const selectedCount = Object.values(checked).filter(Boolean).length;

  return (
    <>
      <UnderlineTabs
        ariaLabel="Saved views"
        className="u-rise u-delay-2"
        tabs={views.map((v) => ({ value: v.id, label: v.label, count: v.count }))}
        value={viewId}
        onChange={setViewId}
        trailing={
          <button type="button" className={styles.saveView}>
            + Save view
          </button>
        }
      />

      <section className={`${styles.toolbar} u-rise u-delay-2`}>
        <SearchField id="contact-search" label="Search contacts" placeholder="Search by name, email or company" className={styles.search} />
        {filters.map((filter) => (
          <FilterButton key={filter} label={filter} />
        ))}
        <span className={styles.spacer} />
        <span className={styles.selected}>{selectedCount} selected</span>
      </section>

      <div className={styles.layout}>
        <Card padding="xs" className={`${styles.tableCard} u-rise u-delay-3`}>
          <Table minWidth={760} density="compact">
            <thead>
              <tr>
                <th className={styles.checkCol}>
                  <span className="sr-only">Select</span>
                </th>
                <th>Name ↓</th>
                <th>Lifecycle</th>
                <th>Company</th>
                <th>Owner</th>
                <th>Tags</th>
                <th>Score</th>
                <th>Last activity</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ contact, tone }, i) => (
                <tr
                  key={contact.id}
                  className={cx(styles.row, contact.id === openId && styles.rowSelected, "u-rise")}
                  style={{ animationDelay: `${300 + i * 60}ms` }}
                >
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select ${contact.name}`}
                      checked={!!checked[contact.id]}
                      onChange={() => setChecked((prev) => ({ ...prev, [contact.id]: !prev[contact.id] }))}
                      className={styles.checkbox}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => setOpenId(contact.id)}
                      aria-haspopup="dialog"
                      className={styles.person}
                    >
                      <Avatar name={contact.name} tone={tone} size="md" />
                      <span className={styles.personText}>
                        <span className={styles.personName}>{contact.name}</span>
                        <span className={styles.subtle}>{contact.email}</span>
                      </span>
                    </button>
                  </td>
                  <td>
                    <Badge tone={lifecycleTone[contact.lifecycle]}>{contact.lifecycle}</Badge>
                  </td>
                  <td className={styles.secondary}>{contact.company}</td>
                  <td className={styles.secondary}>{contact.owner}</td>
                  <td>
                    <Badge variant="tag">{contact.tag}</Badge>
                  </td>
                  <td>
                    <span className={styles.score}>
                      <ProgressBar value={contact.score} color={scoreColor(contact.score)} size="sm" flat delayMs={600} className={styles.scoreBar} />
                      <span className={styles.scoreValue}>{contact.score}</span>
                    </span>
                  </td>
                  <td className={styles.last}>{contact.lastActivity}</td>
                </tr>
              ))}
            </tbody>
          </Table>
          <div className={styles.pagination}>
            <span>
              Showing 1–{rows.length} of {total} contacts
            </span>
            <span className={styles.pages}>
              <Button size="sm">Previous</Button>
              <Button size="sm">Next</Button>
            </span>
          </div>
        </Card>

      </div>

      <Modal
        open={!!open}
        onClose={() => setOpenId(undefined)}
        title={open?.name ?? ""}
        description={open ? `${open.role} · ${open.company}` : undefined}
        icon={open && <Avatar name={open.name} tone={avatarTone(openIndex)} size="lg" />}
        footer={
          open && (
            <div className={styles.profileFooter}>
              {converted[open.id] ? (
                <>
                  <span className={styles.convertedNote}>Converted to a client.</span>
                  <Button variant="primary" icon="arrowRight" href={routes.admin.clientProfile(converted[open.id]).overview}>
                    View client profile
                  </Button>
                </>
              ) : open.lifecycle === "Client" ? (
                <span className={styles.convertedNote}>This contact is already a client.</span>
              ) : (
                <>
                  <span className={styles.convertedNote}>Signed up? Create their client account and portal.</span>
                  <Button variant="primary" icon="briefcase" onClick={() => setConverting(true)}>
                    Convert to client
                  </Button>
                </>
              )}
            </div>
          )
        }
      >
        {open && <ContactProfile key={open.id} contact={open} />}
      </Modal>

      {open && (
        <ClientFormModal
          key={open.id}
          open={converting}
          onClose={() => setConverting(false)}
          plans={plans}
          onSubmit={onAddClient}
          convert={{
            contactName: open.name,
            prefill: {
              businessName: open.company === "—" ? "" : open.company,
              displayName: "",
              contactName: open.name,
              contactRole: open.role,
              contactEmail: open.email,
            },
            onConverted: ({ clientId }) => {
              setConverted((prev) => ({ ...prev, [open.id]: clientId }));
              setConverting(false);
            },
          }}
        />
      )}
    </>
  );
}
