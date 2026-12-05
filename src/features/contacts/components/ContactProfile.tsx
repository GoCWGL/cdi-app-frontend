"use client";

import { useState } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Badge } from "@/components/ui/Badge";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { lifecycleTone } from "../lifecycle-tone";
import type { Contact } from "../types";
import styles from "./ContactProfile.module.scss";

type Section = "overview" | "activity" | "deals" | "sessions";

const sections = [
  { value: "overview", label: "Overview" },
  { value: "activity", label: "Activity" },
  { value: "deals", label: "Deals" },
  { value: "sessions", label: "Sessions" },
] as const;

const actions: { label: string; icon: IconName }[] = [
  { label: "Email", icon: "mail" },
  { label: "Call", icon: "phone" },
  { label: "Book", icon: "calendar" },
  { label: "Task", icon: "checkSquare" },
];

/** Body of the contact popup: quick actions, then overview fields or related records. */
export function ContactProfile({ contact }: { contact: Contact }) {
  const [section, setSection] = useState<Section>("overview");

  const fields = [
    ["Email", contact.email || "—"],
    ["Phone", contact.phone || "—"],
    ["Owner", contact.owner || "—"],
    ["Lead source", contact.source || "—"],
    ["Lifecycle", contact.lifecycle],
    ["Tags", contact.tags.join(", ") || "—"],
    ["Last activity", contact.lastActivity],
  ];

  return (
    <div className={styles.profile}>
      <div className={styles.badges}>
        <Badge tone={lifecycleTone[contact.lifecycle]}>{contact.lifecycle}</Badge>
        {contact.tags.map((tag) => (
          <Badge key={tag} variant="tag">
            {tag}
          </Badge>
        ))}
      </div>

      <div className={styles.actions}>
        {actions.map((action) => (
          <button key={action.label} type="button" className={`${styles.action} u-press`}>
            <Icon name={action.icon} size={16} strokeWidth={2} className={styles.actionIcon} />
            {action.label}
          </button>
        ))}
      </div>

      <SegmentedControl ariaLabel="Profile sections" options={sections} value={section} onChange={setSection} variant="muted" size="sm" fill />

      {section === "overview" ? (
        <dl className={styles.fields}>
          {fields.map(([label, value]) => (
            <div key={label} className={styles.field}>
              <dt className={styles.fieldLabel}>{label}</dt>
              <dd className={styles.fieldValue}>{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <ul className={styles.related}>
          {contact.related[section].map((item) => (
            <li key={item.id} className={styles.relatedItem}>
              <span className={styles.relatedText}>
                <span className={styles.relatedTitle}>{item.title}</span>
                <span className={styles.relatedSub}>{item.sub}</span>
              </span>
              <span className={styles.relatedRight}>{item.right}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
