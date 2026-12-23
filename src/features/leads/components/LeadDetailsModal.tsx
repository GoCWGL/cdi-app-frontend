"use client";

import type { ReactNode } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { leadStatusTone } from "../lead-tones";
import { formatLeadAddress } from "../lib/address";
import type { Lead } from "../types";
import { CopyPhoneButton } from "./CopyPhoneButton";
import styles from "./LeadDetailsModal.module.scss";

type LeadDetailsModalProps = {
  /** The lead to show; null keeps the popup closed. */
  lead: Lead | null;
  onClose: () => void;
};

/** One lead's details (all but its office), with the contact number ready to copy or call. */
export function LeadDetailsModal({ lead, onClose }: LeadDetailsModalProps) {
  return (
    <Modal
      open={lead !== null}
      onClose={onClose}
      title={lead?.name ?? ""}
      description={lead ? `Lead from ${lead.month}` : undefined}
      icon={lead && <Avatar name={lead.name} size="lg" />}
      footer={
        lead && (
          <div className={styles.footer}>
            <Button onClick={onClose}>Close</Button>
            {lead.phone && (
              <Button href={`tel:${lead.phone.replace(/[^0-9+]/g, "")}`} variant="primary" icon="phone">
                Call lead
              </Button>
            )}
          </div>
        )
      }
    >
      {lead && (
        <div className={styles.body}>
          <div className={styles.phone}>
            <div className={styles.phoneText}>
              <span className={styles.label}>Contact number</span>
              <span className={styles.phoneNumber}>{lead.phone || "No number given"}</span>
            </div>
            {lead.phone && <CopyPhoneButton key={lead.id} phone={lead.phone} name={lead.name} />}
          </div>
          <dl className={styles.list}>
            <Item label="Email">{lead.email && <a href={`mailto:${lead.email}`}>{lead.email}</a>}</Item>
            <Item label="Code">{lead.code}</Item>
            <Item label="Status">
              <Badge tone={leadStatusTone(lead.status)}>{lead.status}</Badge>
            </Item>
            <Item label="Stage">{lead.stage}</Item>
            <Item label="Source">{lead.source}</Item>
            <Item label="Business connect">{lead.channel}</Item>
            <Item label="Month">{lead.month}</Item>
            <Item label="Address" wide>
              {formatLeadAddress(lead)}
            </Item>
            <Item label="Notes from our team" wide>
              {lead.notes && <span className={styles.notes}>{lead.notes}</span>}
            </Item>
          </dl>
        </div>
      )}
    </Modal>
  );
}

function Item({ label, wide = false, children }: { label: string; wide?: boolean; children: ReactNode }) {
  return (
    <div className={wide ? styles.wide : undefined}>
      <dt className={styles.label}>{label}</dt>
      <dd>{children || "—"}</dd>
    </div>
  );
}
