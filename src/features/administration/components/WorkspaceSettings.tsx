"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { cx } from "@/utils/cx";
import type { WorkspaceSettingsData } from "../types";
import styles from "./WorkspaceSettings.module.scss";

type Section = "general" | "branding" | "notifications" | "security" | "plan";

const sections: { id: Section; label: string; icon: IconName }[] = [
  { id: "general", label: "General", icon: "building" },
  { id: "branding", label: "Portal branding", icon: "palette" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "security", label: "Security", icon: "shield" },
  { id: "plan", label: "Plan & billing", icon: "card" },
];

function Panel({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer?: boolean }) {
  return (
    <Card as="section" padding="lg" className={`${styles.panel} u-slide`}>
      <div className={styles.panelHead}>
        <h2 className={styles.panelTitle}>{title}</h2>
        <p className={styles.panelDescription}>{description}</p>
      </div>
      {children}
      {footer && (
        <div className={styles.footer}>
          <Button>Cancel</Button>
          <Button variant="primary">Save changes</Button>
        </div>
      )}
    </Card>
  );
}

/** Section nav plus the active settings panel. Saving is not wired to the API yet. */
export function WorkspaceSettings({ general, brand, notifications, security, plan }: WorkspaceSettingsData) {
  const [section, setSection] = useState<Section>("general");
  const [color, setColor] = useState(brand.selected);
  const [toggles, setToggles] = useState(() => Object.fromEntries([...notifications, ...security].map((t) => [t.key, t.enabled])));
  const flip = (key: string) => setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  const toggleList = (items: typeof notifications) => (
    <div className={styles.list}>
      {items.map((item) => (
        <div key={item.key} className={styles.listRow}>
          <span className={styles.listText}>
            <span className={styles.listLabel}>{item.label}</span>
            <span className={styles.listSub}>{item.description}</span>
          </span>
          <Switch checked={!!toggles[item.key]} onChange={() => flip(item.key)} label={item.label} />
        </div>
      ))}
    </div>
  );

  return (
    <div className={styles.layout}>
      <Card as="nav" aria-label="Settings sections" padding="none" className={`${styles.nav} u-rise u-delay-2`}>
        {sections.map((s) => (
          <button key={s.id} type="button" onClick={() => setSection(s.id)} aria-current={section === s.id ? "page" : undefined} className={cx(styles.navItem, section === s.id && styles.navItemOn)}>
            <Icon name={s.icon} size={18} />
            {s.label}
          </button>
        ))}
      </Card>

      <div className={styles.content}>
        {section === "general" && (
          <Panel key="general" title="Workspace" description="Shown on invoices, client portals and emails we send for you." footer>
            <div className={styles.formGrid}>
              <TextField id="w-name" label="Display name" defaultValue={general.name} autoComplete="organization" />
              <TextField id="w-legal" label="Legal name" defaultValue={general.legalName} />
              <TextField id="w-email" label="Support email" type="email" defaultValue={general.supportEmail} autoComplete="email" />
              <TextField id="w-phone" label="Phone" type="tel" defaultValue={general.phone} autoComplete="tel" />
              <SelectField id="w-tz" label="Time zone" options={general.timeZones} defaultValue={general.timeZone} />
              <SelectField id="w-cur" label="Currency" options={general.currencies} defaultValue={general.currency} />
            </div>
          </Panel>
        )}

        {section === "branding" && (
          <Panel key="branding" title="Portal branding" description="Every client portal uses your logo and accent color." footer>
            <div className={styles.brandRow}>
              <div className={styles.logo}>
                <span className={styles.logoMark} style={{ background: color }}>
                  CD
                </span>
                <div className={styles.listText}>
                  <span className={styles.listLabel}>Logo</span>
                  <span className={styles.listSub}>SVG or PNG, at least 256 × 256</span>
                </div>
                <Button size="sm" icon="upload">
                  Replace
                </Button>
              </div>
            </div>
            <div className={styles.swatches} role="radiogroup" aria-label="Accent color">
              {brand.colors.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={c === color}
                  aria-label={`Accent ${c}`}
                  className={cx(styles.swatch, c === color && styles.swatchOn)}
                  style={{ "--swatch": c } as CSSProperties}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
            <div className={styles.preview} style={{ "--swatch": color } as CSSProperties}>
              <span className={styles.previewBar} />
              <span className={styles.previewText}>
                <strong>Preview:</strong> Lakeview Dental’s portal
              </span>
              <span className={styles.previewButton}>View all leads</span>
            </div>
          </Panel>
        )}

        {section === "notifications" && (
          <Panel key="notifications" title="Notifications" description="Emails to you about imports, overdue invoices and practices that need attention.">
            {toggleList(notifications)}
          </Panel>
        )}

        {section === "security" && (
          <Panel key="security" title="Security" description="Lead lists include patient contact details. Keep access tight.">
            {toggleList(security)}
          </Panel>
        )}

        {section === "plan" && (
          <Panel key="plan" title="Plan & billing" description="Your Champion CRM subscription.">
            <div className={styles.plan}>
              <div className={styles.planInfo}>
                <span className={styles.planName}>
                  {plan.name} plan <Badge tone="success" size="sm">Active</Badge>
                </span>
                <span className={styles.listSub}>{plan.renews}</span>
              </div>
              <Button variant="primary">Change plan</Button>
            </div>
            <dl className={styles.planStats}>
              <div>
                <dt>Team seats</dt>
                <dd>{plan.seats}</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>{plan.storage}</dd>
              </div>
            </dl>
            <div className={styles.danger}>
              <div className={styles.listText}>
                <span className={styles.listLabel}>Export all data</span>
                <span className={styles.listSub}>Clients, leads, documents and invoices as CSV files.</span>
              </div>
              <Button size="sm" icon="download">
                Request export
              </Button>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
