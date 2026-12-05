"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { FormFooter, FormSection } from "@/components/ui/FormSection";
import { TextField } from "@/components/ui/Field";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { Switch } from "@/components/ui/Switch";
import { features, SUPER_ADMIN } from "@/lib/auth/access";
import { cx } from "@/utils/cx";
import { inviteTeamMember, updateTeamMember } from "../actions/team";
import type { StaffMember } from "../api/get-team";
import styles from "./TeamMemberModal.module.scss";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const roles = [
  { value: SUPER_ADMIN, hint: "Controls everything, including the team: can add Super Admins and Admins." },
  { value: "Admin", hint: "Can use only the features you choose below." },
] as const;

type Props = {
  open: boolean;
  onClose: () => void;
  /** The member being edited; omit to add one. */
  member?: StaffMember;
  /** The signed-in user can't demote or deactivate themself. */
  isSelf?: boolean;
};

/** Popup to add a team member or change their role, features and access. */
export function TeamMemberModal({ open, onClose, member, isSelf = false }: Props) {
  const id = useId();
  const editing = Boolean(member);
  const initial = () => ({
    name: member?.name ?? "",
    email: member?.email ?? "",
    title: member?.title ?? "",
    role: member?.role ?? "Admin",
    permissions: member?.role === SUPER_ADMIN ? [] : (member?.permissions ?? []),
    isActive: member ? member.status !== "Inactive" : true,
  });
  const [form, setForm] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const superAdmin = form.role === SUPER_ADMIN;

  const close = () => {
    setForm(initial());
    setError(null);
    setNotice(null);
    onClose();
  };

  const toggle = (feature: string) =>
    setForm((f) => ({
      ...f,
      permissions: f.permissions.includes(feature) ? f.permissions.filter((p) => p !== feature) : [...f.permissions, feature],
    }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!editing) {
      if (!form.name.trim()) return setError("Enter their name.");
      if (!EMAIL.test(form.email.trim())) return setError("Enter a valid email.");
    }
    startTransition(async () => {
      const res = member
        ? await updateTeamMember(member.id, { role: form.role, permissions: form.permissions, isActive: form.isActive })
        : await inviteTeamMember({ ...form, name: form.name.trim(), email: form.email.trim() });
      if (!res.ok) return setError(res.error);
      if (member) return close();
      setError(null);
      setNotice(`Invite sent to ${res.email} with a temporary password.`);
      setForm({ ...initial(), role: form.role });
    });
  };

  const formId = `${id}-form`;

  return (
    <Modal
      open={open}
      onClose={close}
      size="lg"
      title={member ? `Edit ${member.name}` : "Add a team member"}
      description={
        member
          ? "Changes apply on their next click; they don’t need to sign in again."
          : "They get an email with a temporary password and change it after signing in."
      }
      icon={<IconTile icon={editing ? "edit" : "userPlus"} tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter status={error ? { tone: "error", content: error } : notice ? { tone: "success", content: notice } : null}>
          <Button type="button" onClick={close}>
            {notice ? "Done" : "Cancel"}
          </Button>
          <Button type="submit" form={formId} variant="primary" icon={editing ? "check" : "send"} disabled={pending}>
            {pending ? "Saving…" : editing ? "Save changes" : "Send invite"}
          </Button>
        </FormFooter>
      }
    >
      <form id={formId} onSubmit={submit} noValidate>
        {!member && (
          <FormSection icon="user" title="Person" description="Who you’re adding to the admin portal.">
            <TextField id={`${id}-name`} label="Full name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="off" />
            <TextField id={`${id}-title`} label="Job title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} autoComplete="off" />
            <FormSection.Wide>
              <TextField id={`${id}-email`} label="Email address" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="off" />
            </FormSection.Wide>
          </FormSection>
        )}

        <FormSection icon="shield" title="Role" description="What they can manage.">
          <FormSection.Wide>
            <fieldset className={styles.options} disabled={isSelf}>
              <legend className="sr-only">Role</legend>
              {roles.map((r) => (
                <label key={r.value} className={cx(styles.option, form.role === r.value && styles.checked)}>
                  <input type="radio" name={`${id}-role`} value={r.value} checked={form.role === r.value} onChange={() => setForm({ ...form, role: r.value })} className={styles.radio} />
                  <span className={styles.text}>
                    <span className={styles.name}>{r.value}</span>
                    <span className={styles.hint}>{r.hint}</span>
                  </span>
                </label>
              ))}
            </fieldset>
            {isSelf && <p className={styles.note}>You can’t change your own role.</p>}
          </FormSection.Wide>
        </FormSection>

        <FormSection icon="checkSquare" title="Features" description={superAdmin ? "A Super Admin has every feature." : "Choose what this Admin can open."}>
          <FormSection.Wide>
            <fieldset className={styles.features} disabled={superAdmin}>
              <legend className="sr-only">Features</legend>
              {features.map((f) => (
                <label key={f.id} className={styles.feature}>
                  <input type="checkbox" checked={superAdmin || form.permissions.includes(f.id)} onChange={() => toggle(f.id)} />
                  <span>{f.label}</span>
                </label>
              ))}
            </fieldset>
          </FormSection.Wide>
        </FormSection>

        {member && !isSelf && (
          <FormSection icon="lock" title="Access" description="Turning this off signs them out everywhere right away.">
            <FormSection.Wide>
              <span className={styles.access}>
                <Switch checked={form.isActive} onChange={(isActive) => setForm({ ...form, isActive })} label="Can sign in" />
                <span>{form.isActive ? "Can sign in" : "Deactivated"}</span>
              </span>
            </FormSection.Wide>
          </FormSection>
        )}
      </form>
    </Modal>
  );
}

/** "Add member" button with its popup. */
export function InviteMemberButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" icon="userPlus" raised onClick={() => setOpen(true)}>
        Add member
      </Button>
      <TeamMemberModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

/** A row's Edit button with its popup. */
export function EditMemberButton({ member, isSelf }: { member: StaffMember; isSelf: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" icon="edit" aria-label={`Edit ${member.name}`} onClick={() => setOpen(true)}>
        Edit
      </Button>
      <TeamMemberModal open={open} onClose={() => setOpen(false)} member={member} isSelf={isSelf} />
    </>
  );
}
