"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { LeadImportResult, LeadImportRow } from "@/features/leads/types";
import { AddLeadPanel } from "./AddLeadPanel";

type AddClientLeadsButtonProps = {
  clientId: string;
  clientName: string;
  onAdd: (clientId: string, rows: LeadImportRow[]) => Promise<LeadImportResult>;
};

/** "Add leads" on a client's full profile: the Client Progress popup with this client already chosen. */
export function AddClientLeadsButton({ clientId, clientName, onAdd }: AddClientLeadsButtonProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button size="sm" variant="primary" icon="userPlus" onClick={() => setOpen(true)}>
        Add leads
      </Button>
      {open && <AddLeadPanel clients={[{ id: clientId, name: clientName }]} initialClientId={clientId} onAdd={onAdd} onClose={() => setOpen(false)} />}
    </>
  );
}
