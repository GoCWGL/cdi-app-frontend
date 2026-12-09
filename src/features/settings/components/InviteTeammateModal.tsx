"use client";

import { useId, useState, type FormEvent } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { cx } from "@/utils/cx";
import { TEAM_INVITE_LIMIT, type TeamRole } from "../types";
import styles from "./InviteTeammateModal.module.scss";

export type TeammateInvite = { name: string; email: string; role: Exclude<TeamRole, "Owner"> };

type InviteTeammateModalProps = {
  open: boolean;
  onClose: () => void;
  onInvite: (invite: TeammateInvite) => void;
  /** Invited teammates so far, pending ones included; the owner doesn't count. */
  seatsUsed: number;
  /** Emails already on the team, lowercased, so the same person isn't invited twice. */
  takenEmails: string[];
};

const roleOptions: { value: TeammateInvite["role"]; icon: IconName; title: string; description: string }[] = [
  { value: "Manager", icon: "sliders", title: "Manager", description: "Works leads, updates settings and manages campaigns." },
  { value: "Viewer", icon: "eye", title: "Viewer", description: "Sees leads and reports, but can’t change anything." },
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Errors = Partial<Record<"name" | "email", string>>;

function validate(name: string, email: string, takenEmails: string[]): Errors {
  const errors: Errors = {};
  if (!name.trim()) errors.name = "Enter your teammate’s name.";
  const address = email.trim().toLowerCase();
  if (!address) errors.email = "Enter an email address.";
  else if (!EMAIL.test(address)) errors.email = "That doesn’t look like a valid email address.";
  else if (takenEmails.includes(address)) errors.email = "This person is already on your team.";
  return errors;
}

/** Invite a teammate by email, choosing what they can do. Capped at TEAM_INVITE_LIMIT seats. */
export function InviteTeammateModal({ open, onClose, onInvite, seatsUsed, takenEmails }: InviteTeammateModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="md"
      title="Invite a teammate"
      description="They’ll get an email with a secure link to set up their login and join your portal."
      icon={<IconTile icon="userPlus" tone="primary" size="lg" variant="soft" />}
      footer={<InviteFooter onClose={onClose} full={seatsUsed >= TEAM_INVITE_LIMIT} />}
    >
      {/* Remounted on every open so the form starts empty. */}
      {open && <InviteForm onInvite={onInvite} seatsUsed={seatsUsed} takenEmails={takenEmails} />}
    </Modal>
  );
}

const FORM_ID = "invite-teammate-form";

function InviteFooter({ onClose, full }: { onClose: () => void; full: boolean }) {
  return (
    <div className={styles.footer}>
      <span className={styles.footerNote}>
        <Icon name="lock" size={14} strokeWidth={2} />
        Invite links expire after 7 days.
      </span>
      <div className={styles.footerActions}>
        <Button type="button" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" form={FORM_ID} variant="primary" icon="send" disabled={full}>
          Send invite
        </Button>
      </div>
    </div>
  );
}

function InviteForm({ onInvite, seatsUsed, takenEmails }: Pick<InviteTeammateModalProps, "onInvite" | "seatsUsed" | "takenEmails">) {
  const id = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<TeammateInvite["role"]>("Viewer");
  const [submitted, setSubmitted] = useState(false);

  const errors = submitted ? validate(name, email, takenEmails) : {};
  const left = TEAM_INVITE_LIMIT - seatsUsed;
  const full = left <= 0;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (full || Object.keys(validate(name, email, takenEmails)).length) return;
    onInvite({ name: name.trim(), email: email.trim().toLowerCase(), role });
  };

  return (
    <form id={FORM_ID} className={styles.form} onSubmit={submit} noValidate>
      <div className={cx(styles.seats, full && styles.seatsFull)} role="status">
        <div className={styles.seatsText}>
          <span className={styles.seatsLabel}>Team seats</span>
          <span className={styles.seatsCount}>
            {full ? "All seats are in use" : `${left} of ${TEAM_INVITE_LIMIT} ${left === 1 ? "seat" : "seats"} left`}
          </span>
        </div>
        <div className={styles.meter} aria-hidden="true">
          {Array.from({ length: TEAM_INVITE_LIMIT }, (_, i) => (
            <span key={i} className={cx(styles.meterSeg, i < seatsUsed && styles.meterUsed)} />
          ))}
        </div>
      </div>

      {full ? (
        <p className={styles.fullNote}>
          You’ve invited the maximum of {TEAM_INVITE_LIMIT} teammates. Cancel a pending invite or remove a teammate to free up a seat.
        </p>
      ) : (
        <>
          <div className={styles.fields}>
            <div>
              <TextField
                id={`${id}-name`}
                label="Full name"
                placeholder="e.g. Jordan Lee"
                autoComplete="off"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </div>
            <div>
              <TextField
                id={`${id}-email`}
                type="email"
                label="Work email"
                placeholder="name@yourpractice.com"
                autoComplete="off"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {errors.email && <FieldError>{errors.email}</FieldError>}
            </div>
          </div>

          <fieldset className={styles.roles}>
            <legend className={styles.rolesLegend}>Access level</legend>
            <div className={styles.roleGrid}>
              {roleOptions.map((option) => (
                <label key={option.value} className={cx(styles.role, role === option.value && styles.roleActive)}>
                  <input
                    type="radio"
                    name={`${id}-role`}
                    value={option.value}
                    checked={role === option.value}
                    onChange={() => setRole(option.value)}
                    className="sr-only"
                  />
                  <span className={styles.roleIcon}>
                    <Icon name={option.icon} size={16} strokeWidth={2} />
                  </span>
                  <span className={styles.roleText}>
                    <span className={styles.roleTitle}>{option.title}</span>
                    <span className={styles.roleDesc}>{option.description}</span>
                  </span>
                  <span className={styles.roleCheck} aria-hidden="true">
                    <Icon name="check" size={12} strokeWidth={3} />
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </>
      )}
    </form>
  );
}

function FieldError({ children }: { children: string }) {
  return (
    <span className={styles.error} role="alert">
      <Icon name="alert" size={13} strokeWidth={2.2} />
      {children}
    </span>
  );
}
