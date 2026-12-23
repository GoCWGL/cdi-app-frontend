"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { exactCurrency } from "../lib/total-paid";
import type { RemovePaymentResult } from "../types";
import styles from "./RemovePaymentButton.module.scss";

type RemovePaymentButtonProps = {
  payment: { id: string; amount: number; description: string; date: string; client: string };
  onRemove: (paymentId: string) => Promise<RemovePaymentResult>;
};

/** Removes a payment entered by mistake, after a confirmation popup. */
export function RemovePaymentButton({ payment, onRemove }: RemovePaymentButtonProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const amount = exactCurrency(payment.amount);

  const show = () => {
    setError(null);
    setOpen(true);
  };
  const close = () => {
    if (!pending) setOpen(false);
  };
  const confirm = () =>
    startTransition(async () => {
      setError(null);
      const res = await onRemove(payment.id);
      if (res.ok) setOpen(false);
      else setError(res.error);
    });

  return (
    <>
      <button type="button" className={styles.trigger} onClick={show} aria-label={`Remove ${amount} payment from ${payment.date}`} title="Remove payment">
        <Icon name="trash" size={15} strokeWidth={2} />
      </button>
      <Modal
        open={open}
        onClose={close}
        size="sm"
        title="Remove this payment?"
        description={`It comes off ${payment.client}’s total paid and your Finance totals. This can’t be undone.`}
        icon={<IconTile icon="trash" tone="danger" size="lg" variant="solid" />}
        footer={
          <div className={styles.footer}>
            <Button type="button" onClick={close} disabled={pending} autoFocus>
              Cancel
            </Button>
            <Button type="button" variant="danger" icon="trash" onClick={confirm} disabled={pending} className={styles.confirm}>
              {pending ? "Removing…" : "Remove payment"}
            </Button>
          </div>
        }
      >
        <div className={styles.body}>
          <p className={styles.payment}>
            <strong>{amount}</strong>
            <span>
              {payment.description} · {payment.date}
            </span>
          </p>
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
