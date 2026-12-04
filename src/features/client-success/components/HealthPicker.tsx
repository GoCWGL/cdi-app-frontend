"use client";

import { useState, useTransition } from "react";
import { Icon } from "@/components/ui/Icon";
import { toneClass, type Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { SetHealthResult } from "../actions/set-health";
import { progressHealths, type ProgressHealth } from "../types";
import styles from "./HealthPicker.module.scss";

const tone: Record<ProgressHealth, Tone> = { "On track": "success", "Needs attention": "warning", "At risk": "danger" };

type HealthPickerProps = {
  clientId: string;
  value: ProgressHealth;
  onChange: (clientId: string, health: string) => Promise<SetHealthResult>;
};

/** Lets an admin set a client's health; it shows on Client Progress straight away. */
export function HealthPicker({ clientId, value, onChange }: HealthPickerProps) {
  const [health, setHealth] = useState(value);
  const [status, setStatus] = useState<{ tone: "saved" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const choose = (next: ProgressHealth) => {
    if (next === health || pending) return;
    const previous = health;
    setHealth(next);
    setStatus(null);
    startTransition(async () => {
      const res = await onChange(clientId, next);
      if (res.ok) return setStatus({ tone: "saved", text: "Saved" });
      setHealth(previous);
      setStatus({ tone: "error", text: res.error });
    });
  };

  return (
    <div className={styles.wrap}>
      <div role="radiogroup" aria-label="Client health" className={styles.group}>
        {progressHealths.map((h) => {
          const on = h === health;
          return (
            <button
              key={h}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={pending && !on}
              onClick={() => choose(h)}
              className={cx(styles.option, toneClass(tone[h]), on && styles.on)}
            >
              <span aria-hidden="true" className={styles.dot} />
              {h}
            </button>
          );
        })}
      </div>
      <span className={cx(styles.status, status?.tone === "error" && styles.error)} aria-live="polite">
        {pending ? (
          "Saving…"
        ) : status ? (
          <>
            <Icon name={status.tone === "saved" ? "check" : "alert"} size={13} strokeWidth={2.4} />
            {status.text}
          </>
        ) : (
          "Shown on Client Progress"
        )}
      </span>
    </div>
  );
}
