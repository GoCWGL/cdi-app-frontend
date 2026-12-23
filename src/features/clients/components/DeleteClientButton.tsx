"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { deleteClient } from "../actions/clients";
import styles from "./DeleteClientButton.module.scss";

type DeleteClientButtonProps = {
  client: { id: string; businessName: string };
  size?: "sm" | "md";
};

/** Deletes a client after a confirmation popup, then opens the client list. */
export function DeleteClientButton({ client, size = "md" }: DeleteClientButtonProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const show = () => {
    setError(null);
    setOpen(true);
  };
  // Once the delete is on its way it can't be cancelled, so the popup stays until it's done.
  const close = () => {
    if (!pending) setOpen(false);
  };
  const confirm = () =>
    startTransition(async () => {
      setError(null);
      // Only comes back when it failed: a successful delete redirects to the client list.
      const res = await deleteClient(client.id);
      if (res) setError(res.error);
    });

  return (
    <>
      <Button size={size} icon="trash" variant="danger" onClick={show} aria-label={`Delete ${client.businessName}`}>
        Delete
      </Button>
      <Modal
        open={open}
        onClose={close}
        size="sm"
        title="Are you sure you want to delete this client?"
        description="Everything connected to them is permanently deleted. This can’t be undone."
        icon={<IconTile icon="trash" tone="danger" size="lg" variant="solid" />}
        footer={
          <div className={styles.footer}>
            <Button type="button" onClick={close} disabled={pending} autoFocus>
              Cancel
            </Button>
            <Button type="button" variant="danger" icon="trash" onClick={confirm} disabled={pending} className={styles.confirm}>
              {pending ? "Deleting…" : "Yes, delete client"}
            </Button>
          </div>
        }
      >
        <div className={styles.body}>
          <p className={styles.client}>{client.businessName}</p>
          <div className={styles.note}>
            <p>This also deletes their:</p>
            <ul>
              <li>Portal logins and leads</li>
              <li>Graphics, social media posts and connected accounts</li>
              <li>Files in the Media Library</li>
              <li>Invoices and payments, which also come off your Finance totals</li>
            </ul>
          </div>
          {error && (
            <p className={styles.error} role="alert">
              <Icon name="alert" size={14} strokeWidth={2.2} />
              <span>{error}</span>
            </p>
          )}
        </div>
      </Modal>
    </>
  );
}
