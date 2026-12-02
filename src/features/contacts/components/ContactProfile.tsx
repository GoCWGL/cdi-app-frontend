"use client";

import { useState } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import type { Tone } from "@/components/ui/tone";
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

type ContactProfileProps = { contact: Contact; avatarTone: Tone };

export function ContactProfile({ contact, avatarTone }: ContactProfileProps) {
  const [section, setSection] = useState<Section>("overview");

  const fields = [
    ["Email", contact.email],
    ["Phone", contact.phone],
    ["Owner", contact.owner],
    ["Lead source", contact.source],
    ["Lifecycle", contact.lifecycle],
    ["Lead score", String(contact.score)],
    ["Tags", contact.tag],
    ["Last activity", contact.lastActivity],
  ];

  return (
    <Card as="aside" aria-label="Contact profile" className={`${styles.panel} u-slide u-delay-4`}>
      <div className={styles.identity}>
        <Avatar name={contact.name} tone={avatarTone} size="xl" />
        <div className={styles.identityText}>
          <h2 className={styles.name}>{contact.name}</h2>
          <span className={styles.role}>
            {contact.role} · {contact.company}
          </span>
          <Badge tone={lifecycleTone[contact.lifecycle]} className={styles.lifecycle}>
            {contact.lifecycle}
          </Badge>
        </div>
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
    </Card>
  );
}
