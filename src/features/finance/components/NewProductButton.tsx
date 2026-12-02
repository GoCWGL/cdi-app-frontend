"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ProductInput, ProductResult } from "../types";
import { ProductFormModal } from "./ProductFormModal";

type NewProductButtonProps = {
  kinds: string[];
  onAdd: (input: ProductInput) => Promise<ProductResult>;
};

/** "New product" button that opens the product popup. */
export function NewProductButton({ kinds, onAdd }: NewProductButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" icon="plus" raised onClick={() => setOpen(true)}>
        New product
      </Button>
      <ProductFormModal open={open} onClose={() => setOpen(false)} kinds={kinds} onSubmit={onAdd} />
    </>
  );
}
