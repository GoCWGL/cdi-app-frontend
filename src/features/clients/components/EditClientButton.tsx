"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { ClientAccount, ClientInput, ClientResult } from "../types";
import { ClientFormModal } from "./ClientFormModal";

type EditClientButtonProps = {
  client: ClientAccount;
  plans: { value: string; label: string }[];
  onUpdate: (id: string, input: ClientInput) => Promise<ClientResult>;
  size?: "sm" | "md";
};

/** Row action that opens the client popup filled in with this client's details. */
export function EditClientButton({ client, plans, onUpdate, size = "sm" }: EditClientButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size={size} icon="edit" onClick={() => setOpen(true)} aria-label={`Edit ${client.businessName}`}>
        Edit
      </Button>
      {/* Keyed on the client so the form reloads its values after a save. */}
      <ClientFormModal
        key={JSON.stringify(client)}
        open={open}
        onClose={() => setOpen(false)}
        plans={plans}
        client={client}
        onSubmit={(input) => onUpdate(client.id, input)}
      />
    </>
  );
}
