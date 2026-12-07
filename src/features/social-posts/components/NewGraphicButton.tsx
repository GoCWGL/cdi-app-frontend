"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { PostEditorModal } from "./PostEditorModal";

/** Admin viewing a client's portal: design a graphic for this client and send it for approval. */
export function NewGraphicButton({ clientId, clientName }: { clientId: string; clientName: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" icon="plus" raised onClick={() => setOpen(true)}>
        New graphic
      </Button>
      {open && <PostEditorModal open onClose={() => setOpen(false)} clients={[{ value: clientId, label: clientName }]} defaultClientId={clientId} />}
    </>
  );
}
