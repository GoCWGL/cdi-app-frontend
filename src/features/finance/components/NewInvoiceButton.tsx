"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { BillableClient, InvoiceResult, NewInvoiceInput, Product } from "../types";
import { NewInvoiceModal } from "./NewInvoiceModal";

type NewInvoiceButtonProps = {
  clients: BillableClient[];
  products: Product[];
  stripeConnected: boolean;
  onCreate: (input: NewInvoiceInput) => Promise<InvoiceResult>;
};

/** "New invoice" button that opens the invoice popup. */
export function NewInvoiceButton(props: NewInvoiceButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" icon="plus" raised onClick={() => setOpen(true)}>
        New invoice
      </Button>
      <NewInvoiceModal open={open} onClose={() => setOpen(false)} {...props} />
    </>
  );
}
