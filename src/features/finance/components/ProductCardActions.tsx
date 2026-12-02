"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import type { Product, ProductInput, ProductResult } from "../types";
import { ProductFormModal } from "./ProductFormModal";
import styles from "./ProductFormModal.module.scss";

type ProductCardActionsProps = {
  product: Product;
  kinds: string[];
  /** Clients whose plan is this product; it can't be deleted while any are. */
  clientCount: number;
  onUpdate: (id: string, input: ProductInput) => Promise<ProductResult>;
  onDelete: (id: string) => Promise<ProductResult>;
};

/** Edit and Delete for one product card, each in a popup. */
export function ProductCardActions({ product, kinds, clientCount, onUpdate, onDelete }: ProductCardActionsProps) {
  const [open, setOpen] = useState<"edit" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const close = () => (setOpen(null), setError(null));
  const blocked = clientCount > 0;

  const remove = () =>
    startTransition(async () => {
      const res = await onDelete(product.id);
      if (!res.ok) return setError(res.error);
      close();
    });

  return (
    <>
      <span className={styles.footer}>
        <Button size="sm" icon="trash" onClick={() => setOpen("delete")} aria-label={`Delete ${product.name}`}>
          Delete
        </Button>
        <Button size="sm" icon="edit" onClick={() => setOpen("edit")} aria-label={`Edit ${product.name}`}>
          Edit
        </Button>
      </span>

      {/* Keyed on the product so the form reloads its values after a save. */}
      <ProductFormModal
        key={JSON.stringify(product)}
        open={open === "edit"}
        onClose={close}
        kinds={kinds}
        product={product}
        onSubmit={(input) => onUpdate(product.id, input)}
      />

      <Modal
        open={open === "delete"}
        onClose={close}
        title={`Delete ${product.name}?`}
        icon={<IconTile icon="trash" tone="danger" size="lg" variant="solid" />}
      >
        <p className={styles.confirm}>
          {blocked
            ? `${clientCount} client${clientCount === 1 ? " is" : "s are"} on this package. Move them to another plan on the Clients page before deleting it.`
            : "This removes it from Products & Packages and from the plans offered to clients. This can’t be undone."}
        </p>
        {error && (
          <p className={styles.error} role="alert">
            <Icon name="alert" size={14} strokeWidth={2} /> {error}
          </p>
        )}
        <footer className={styles.footer}>
          <Button type="button" onClick={close}>
            {blocked ? "Close" : "Cancel"}
          </Button>
          {!blocked && (
            <Button type="button" variant="danger" icon="trash" onClick={remove} disabled={pending}>
              {pending ? "Deleting…" : "Delete product"}
            </Button>
          )}
        </footer>
      </Modal>
    </>
  );
}
