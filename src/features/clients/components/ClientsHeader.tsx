"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/Button";
import type { ClientInput, ClientResult } from "../types";
import { ClientFormModal } from "./ClientFormModal";

type ClientsHeaderProps = {
  plans: { value: string; label: string }[];
  onAdd: (input: ClientInput) => Promise<ClientResult>;
};

/** Clients page header with the "Add Client" button that opens its popup. */
export function ClientsHeader({ plans, onAdd }: ClientsHeaderProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <PageHeader
        breadcrumb={["Clients", "Client portals"]}
        title="Clients"
        description="Every client business. Open one to see their full profile and everything their portal shows."
        actions={
          <Button variant="primary" icon="userPlus" raised onClick={() => setOpen(true)}>
            Add Client
          </Button>
        }
      />
      <ClientFormModal open={open} plans={plans} onSubmit={onAdd} onClose={() => setOpen(false)} />
    </>
  );
}
