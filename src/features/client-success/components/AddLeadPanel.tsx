"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormFooter, FormSection } from "@/components/ui/FormSection";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { routes } from "@/config/routes";
import { monthBucket, parseLeadMonth, recentMonthBuckets } from "@/features/leads/lib/lead-month";
import { formatLeadAddress } from "@/features/leads/lib/address";
import { countries, DEFAULT_COUNTRY, regionsByCountry } from "@/features/leads/lib/regions";
import {
  businessConnects,
  leadSources,
  leadStages,
  leadStatuses,
  offices,
  type LeadImportResult,
  type LeadImportRow,
} from "@/features/leads/types";
import { ChoiceField } from "./ChoiceField";
import type { ClientOption } from "./LeadImportPanel";
import styles from "./AddLeadPanel.module.scss";

type AddLeadPanelProps = {
  clients: ClientOption[];
  initialClientId: string;
  onAdd: (clientId: string, rows: LeadImportRow[]) => Promise<LeadImportResult>;
  onClose: () => void;
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** The longest custom value the CRM Server keeps. */
const MAX_CUSTOM = 40;
/** Dropdowns in "Lead details", each with a "Custom…" option. */
const CHOICES = [
  ["office", "Office"],
  ["month", "Month"],
  ["source", "Source"],
  ["channel", "Business connect"],
  ["status", "Status"],
  ["stage", "Stage"],
] as const;
const DEFAULT_SOURCE = "Community event";
/** Business address fields and the most characters the CRM Server keeps for each. */
const ADDRESS = [
  ["address", "Street address", 200],
  ["city", "City", 80],
  ["state", "State or province", 80],
  ["country", "Country", 80],
] as const;


const emptyLead = (): Required<LeadImportRow> => ({
  office: offices[0],
  month: monthBucket(),
  name: "",
  channel: businessConnects[0],
  phone: "",
  email: "",
  status: leadStatuses[0],
  stage: leadStages[0],
  source: DEFAULT_SOURCE,
  notes: "",
  address: "",
  city: "",
  state: "",
  country: DEFAULT_COUNTRY,
  code: "",
});

type Added = { key: number; name: string; clientId: string; clientName: string };

/** The lead just saved, shown in the confirmation popup. */
type Confirmed = Added & Pick<LeadImportRow, "code" | "office" | "month" | "phone" | "email" | "status" | "stage" | "source"> & { address: string };

/**
 * Popup to enter one lead at a time for a chosen client. Open while mounted;
 * the client stays selected so several can be added in a row.
 */
export function AddLeadPanel({ clients, initialClientId, onAdd, onClose }: AddLeadPanelProps) {
  const id = useId();
  const [clientId, setClientId] = useState(initialClientId);
  const [lead, setLead] = useState(emptyLead);
  const [months] = useState(() => recentMonthBuckets());
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState<Added[]>([]);
  const [confirmed, setConfirmed] = useState<Confirmed | null>(null);
  const [pending, startTransition] = useTransition();
  // Bumped after each save so the fields that don't carry over leave custom mode.
  const [resetKey, setResetKey] = useState(0);

  const client = clients.find((c) => c.id === clientId);
  const region = regionsByCountry[lead.country];
  const set = (field: keyof LeadImportRow) => (event: { target: { value: string } }) => setValue(field)(event.target.value);
  const setValue = (field: keyof LeadImportRow) => (value: string) => {
    setLead((prev) => ({ ...prev, [field]: value }));
    setError(null);
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!client) return setError("Choose which client this lead is for.");
    if (!lead.name.trim()) return setError("Enter the contact / lead name.");
    if (lead.email.trim() && !EMAIL.test(lead.email.trim())) return setError("That email address doesn’t look right.");
    for (const [field, label] of CHOICES) {
      const value = lead[field].trim();
      if (!value) return setError(`Type a custom ${label.toLowerCase()}, or pick one from the list.`);
      if (value.length > MAX_CUSTOM) return setError(`Keep the ${label.toLowerCase()} to ${MAX_CUSTOM} characters or fewer.`);
    }
    for (const [field, label, max] of ADDRESS) {
      if (lead[field].trim().length > max) return setError(`Keep the ${label.toLowerCase()} to ${max} characters or fewer.`);
    }
    if (lead.code.trim().length > MAX_CUSTOM) return setError(`Keep the code to ${MAX_CUSTOM} characters or fewer.`);
    const month = parseLeadMonth(lead.month);
    if (!month) return setError(`Month “${lead.month.trim()}” should read like “Oct 2025”.`);
    const row = { ...lead, month, office: lead.office.trim(), source: lead.source.trim(), channel: lead.channel.trim(), status: lead.status.trim(), stage: lead.stage.trim(), address: lead.address.trim(), city: lead.city.trim(), state: lead.state.trim(), country: lead.country.trim(), code: lead.code.trim() };

    startTransition(async () => {
      const res = await onAdd(client.id, [row]);
      if (!res.ok) return setError(res.error);
      const entry: Added = { key: Date.now(), name: lead.name.trim(), clientId: client.id, clientName: client.name };
      setAdded((prev) => [entry, ...prev]);
      setConfirmed({ ...entry, code: row.code, office: row.office, month: row.month, phone: row.phone.trim(), email: row.email.trim(), status: row.status, stage: row.stage, source: row.source, address: formatLeadAddress(row) });
      // Keep office, month and source: leads entered together usually share them.
      setLead({ ...emptyLead(), office: row.office, month: row.month, source: row.source });
      setResetKey((k) => k + 1);
    });
  };

  /** Close the confirmation and go back to the form for the next lead. */
  const addAnother = () => {
    setConfirmed(null);
    requestAnimationFrame(() => document.getElementById(`${id}-name`)?.focus());
  };

  const formId = `${id}-form`;
  const clientOptions = [{ value: "", label: "Choose a client…" }, ...clients.map((c) => ({ value: c.id, label: c.name }))];

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        title="Add new leads"
        description="Enter leads one at a time. Each one shows on the client’s portal Leads page, and that month’s total updates automatically."
        icon={<IconTile icon="userPlus" tone="primary" size="lg" variant="solid" />}
        footer={
          <FormFooter
            note={
              added.length > 0 ? (
                <span className={styles.count}>
                  <Icon name="checkDouble" size={14} strokeWidth={2} />
                  {added.length} {added.length === 1 ? "lead" : "leads"} added
                </span>
              ) : (
                <>
                  <span className={styles.req}>*</span> Required
                </>
              )
            }
            status={
              error
                ? { tone: "error", content: error }
                : added.length > 0
                  ? {
                      tone: "success",
                      content: (
                        <>
                          <strong>{added[0].name}</strong> was added for {added[0].clientName}.
                        </>
                      ),
                      action: (
                        <Button size="sm" icon="eye" href={routes.admin.clientPortal(added[0].clientId).leads}>
                          View in portal
                        </Button>
                      ),
                    }
                  : null
            }
          >
            <Button type="button" onClick={onClose}>
              {added.length ? "Done" : "Cancel"}
            </Button>
            <Button type="submit" form={formId} variant="primary" icon="plus" disabled={pending}>
              {pending ? "Adding…" : added.length ? "Add another lead" : "Add lead"}
            </Button>
          </FormFooter>
        }
      >
        <form id={formId} onSubmit={submit} noValidate>
          <FormSection icon="building" title="Client" description="The practice this lead came in for." columns={1}>
            <SelectField
              id={`${id}-client`}
              label="Client"
              required
              options={clientOptions}
              value={clientId}
              onChange={(e) => (setClientId(e.target.value), setError(null))}
            />
          </FormSection>

          <FormSection icon="user" title="Contact" description="Who the lead is and how to reach them.">
            <TextField id={`${id}-name`} label="Contact / lead name" required value={lead.name} onChange={set("name")} placeholder="Jane Doe" autoComplete="off" />
            <TextField id={`${id}-code`} label="Code" value={lead.code} onChange={set("code")} placeholder="As in your lead sheet" autoComplete="off" />
            <TextField id={`${id}-phone`} label="Contact number" type="tel" value={lead.phone} onChange={set("phone")} placeholder="(503) 555-0100" autoComplete="off" />
            <TextField id={`${id}-email`} label="Email address" type="email" value={lead.email} onChange={set("email")} placeholder="jane@example.com" autoComplete="off" />
          </FormSection>

          <FormSection icon="mapPin" title="Business address" description="Where the lead’s company or practice is. Choose the country first: it sets the list of states or provinces." columns={2}>
            <FormSection.Wide>
              <ChoiceField
                id={`${id}-country`}
                label="Country"
                options={countries}
                value={lead.country}
                onChange={(value) => (setLead((prev) => ({ ...prev, country: value, state: "" })), setError(null))}
                emptyLabel="Choose a country…"
                placeholder="Type the country"
              />
            </FormSection.Wide>
            {region ? (
              <ChoiceField
                key={`state-${lead.country}-${resetKey}`}
                id={`${id}-state`}
                label={region.label}
                options={region.options}
                value={lead.state}
                onChange={setValue("state")}
                emptyLabel={`Choose a ${region.label.toLowerCase()}…`}
                placeholder={`Type the ${region.label.toLowerCase()}`}
              />
            ) : (
              <TextField id={`${id}-state`} label="State / province / region" value={lead.state} onChange={set("state")} placeholder="e.g. Metro Manila" autoComplete="off" />
            )}
            <TextField id={`${id}-city`} label="City" value={lead.city} onChange={set("city")} placeholder="e.g. Portland" autoComplete="off" />
            <FormSection.Wide>
              <TextField
                id={`${id}-address`}
                label="Street address"
                value={lead.address}
                onChange={set("address")}
                placeholder="123 Main St, Suite 4, 97201"
                hint="Street and number, then suite or unit and ZIP / postal code."
                autoComplete="off"
              />
            </FormSection.Wide>
          </FormSection>

          <FormSection icon="target" title="Lead details" description="Where it came from and where it stands. Pick “Custom…” in any list to type a value that isn’t there. Office, month and source carry over to the next lead.">
            <ChoiceField id={`${id}-office`} label="Office" options={offices} value={lead.office} onChange={setValue("office")} placeholder="e.g. Eastside" />
            <ChoiceField id={`${id}-month`} label="Month" options={months} value={lead.month} onChange={setValue("month")} placeholder="e.g. Oct 2025" />
            <ChoiceField id={`${id}-source`} label="Source" options={leadSources} value={lead.source} onChange={setValue("source")} placeholder="e.g. Radio ad" />
            <ChoiceField key={`channel-${resetKey}`} id={`${id}-channel`} label="Business connect" options={businessConnects} value={lead.channel} onChange={setValue("channel")} placeholder="e.g. WhatsApp" />
            <ChoiceField key={`status-${resetKey}`} id={`${id}-status`} label="Status" options={leadStatuses} value={lead.status} onChange={setValue("status")} placeholder="e.g. Waitlist" />
            <ChoiceField key={`stage-${resetKey}`} id={`${id}-stage`} label="Stage" options={leadStages} value={lead.stage} onChange={setValue("stage")} placeholder="e.g. Consultation" />
          </FormSection>

          <FormSection icon="message" title="Notes" description="Optional context for the client’s team." columns={1}>
            <div className={styles.notes}>
              <label htmlFor={`${id}-notes`} className="sr-only">
                Notes
              </label>
              <textarea id={`${id}-notes`} className={styles.textarea} rows={3} value={lead.notes} onChange={set("notes")} placeholder="Where you met, what they need, best time to call…" />
            </div>
          </FormSection>
        </form>
      </Modal>

      <Modal
        open={confirmed !== null}
        onClose={addAnother}
        title="Lead added successfully"
        description={confirmed ? `${confirmed.name} was saved for ${confirmed.clientName} and now shows on their portal Leads page.` : undefined}
        icon={<IconTile icon="checkCircle" tone="success" size="lg" variant="solid" />}
        footer={
          confirmed && (
            <span className={styles.confirmActions}>
              <Button size="sm" icon="eye" href={routes.admin.clientPortal(confirmed.clientId).leads}>
                View in portal
              </Button>
              <span className={styles.confirmMain}>
                <Button type="button" onClick={onClose}>
                  Done
                </Button>
                <Button type="button" variant="primary" icon="plus" onClick={addAnother}>
                  Add another lead
                </Button>
              </span>
            </span>
          )
        }
      >
        {confirmed && (
          <dl className={styles.summary}>
            {(
              [
                ["Client", confirmed.clientName],
                ["Name", confirmed.name],
                ["Code", confirmed.code],
                ["Contact number", confirmed.phone],
                ["Email", confirmed.email],
                ["Business address", confirmed.address],
                ["Office", confirmed.office],
                ["Month", confirmed.month],
                ["Source", confirmed.source],
                ["Status", confirmed.status],
                ["Stage", confirmed.stage],
              ] as const
            ).map(([label, value]) => (
              <div key={label} className={styles.summaryRow}>
                <dt>{label}</dt>
                <dd>{value || "—"}</dd>
              </div>
            ))}
          </dl>
        )}
      </Modal>
    </>
  );
}
