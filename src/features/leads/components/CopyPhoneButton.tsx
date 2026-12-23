"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";

const label = { idle: "Copy", copied: "Copied", failed: "Couldn’t copy" } as const;

/** Copies a lead's contact number and briefly confirms it. */
export function CopyPhoneButton({ phone, name }: { phone: string; name: string }) {
  const [state, setState] = useState<keyof typeof label>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), 2000);
    return () => window.clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      // Missing on plain http pages, which lands in the catch too.
      await navigator.clipboard.writeText(phone);
      setState("copied");
    } catch {
      setState("failed");
    }
  };

  return (
    <>
      <Button size="sm" icon={state === "copied" ? "check" : state === "failed" ? "alert" : "copy"} onClick={copy} aria-label={`Copy ${name}’s contact number`}>
        {label[state]}
      </Button>
      <span className="sr-only" role="status">
        {state === "copied" ? "Contact number copied" : state === "failed" ? "Couldn’t copy the contact number" : ""}
      </span>
    </>
  );
}
