"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { IconName } from "@/assets/icons/paths";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dot } from "@/components/ui/Dot";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Switch } from "@/components/ui/Switch";
import { toneClass } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { SettingsData, TeamRole, ToggleSetting } from "../types";
import styles from "./SettingsWorkspace.module.scss";

type Section = "business" | "notifications" | "social" | "team" | "security";

const sections: { id: Section; label: string; icon: IconName }[] = [
  { id: "business", label: "Business", icon: "building" },
  { id: "notifications", label: "Notifications", icon: "bell" },
  { id: "social", label: "Connected accounts", icon: "link" },
  { id: "team", label: "Team access", icon: "users" },
  { id: "security", label: "Security", icon: "shield" },
];

const roles: TeamRole[] = ["Owner", "Manager", "Viewer"];

function Panel({ title, description, action, children }: { title: string; description: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Card as="section" padding="lg" className={`${styles.panel} u-slide`}>
      <div className={styles.panelHead}>
        <div className={styles.panelTitles}>
          <h2 className={styles.panelTitle}>{title}</h2>
          <span className={styles.panelDescription}>{description}</span>
        </div>
        {action}
      </div>
      {children}
    </Card>
  );
}

function ToggleList({ items, values, onToggle }: { items: ToggleSetting[]; values: Record<string, boolean>; onToggle: (key: string) => void }) {
  return (
    <>
      {items.map((item) => (
        <div key={item.key} className={styles.listRow}>
          <span className={styles.listText}>
            <span className={styles.listLabel}>{item.label}</span>
            <span className={styles.listSub}>{item.description}</span>
          </span>
          <Switch checked={!!values[item.key]} onChange={() => onToggle(item.key)} label={item.label} />
        </div>
      ))}
    </>
  );
}

/** Settings section nav plus the active panel. Saving is not wired to the API yet. */
export function SettingsWorkspace({ business, offices, notifications, security, socials, team, profileHref }: SettingsData & { profileHref: string }) {
  const [section, setSection] = useState<Section>("business");
  const [toggles, setToggles] = useState<Record<string, boolean>>(() =>
    Object.fromEntries([...notifications, ...security].map((t) => [t.key, t.enabled])),
  );
  const [connected, setConnected] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(socials.map((s) => [s.name, s.connected])),
  );

  const toggle = (key: string) => setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className={styles.layout}>
      <Card as="nav" aria-label="Settings sections" padding="none" className={`${styles.nav} u-rise u-delay-2`}>
        {sections.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSection(s.id)}
            aria-current={section === s.id ? "page" : undefined}
            className={cx(styles.navItem, section === s.id && styles.navItemOn)}
          >
            <Icon name={s.icon} size={18} />
            <span className={styles.navLabel}>{s.label}</span>
          </button>
        ))}
      </Card>

      <div className={styles.content}>
        {section === "business" && (
          <Panel key="business" title="Business information" description="Used on your reports and in campaigns we run for you.">
            <div className={styles.formGrid}>
              <TextField id="b-name" label="Business name" defaultValue={business.name} autoComplete="organization" />
              <TextField id="b-web" label="Website" type="url" defaultValue={business.website} autoComplete="url" />
              <TextField id="b-phone" label="Main phone" type="tel" defaultValue={business.phone} autoComplete="tel" />
              <TextField id="b-email" label="Billing email" type="email" defaultValue={business.billingEmail} autoComplete="email" />
            </div>
            <div className={styles.offices}>
              <span className={styles.officesLabel}>Offices</span>
              <div className={styles.officeChips}>
                {offices.map((office) => (
                  <span key={office.name} className={styles.officeChip}>
                    <Dot tone={office.tone} />
                    {office.name}
                  </span>
                ))}
                <Button variant="dashed" size="sm">
                  + Add office
                </Button>
              </div>
            </div>
            <div className={styles.footer}>
              <Button>Cancel</Button>
              <Button variant="primary">Save changes</Button>
            </div>
          </Panel>
        )}

        {section === "notifications" && (
          <Panel key="notifications" title="Notifications" description="Choose how you hear about new leads and updates.">
            <div className={styles.list}>
              <ToggleList items={notifications} values={toggles} onToggle={toggle} />
            </div>
          </Panel>
        )}

        {section === "social" && (
          <Panel
            key="social"
            title="Connected accounts"
            description="Connect your social profiles so our team can post and report for you. You can disconnect at any time."
          >
            <div className={styles.socialGrid}>
              {socials.map((social) => {
                const isConnected = !!connected[social.name];
                return (
                  <div key={social.name} className={`${styles.social} u-lift`}>
                    <span className={cx(styles.socialMark, toneClass(social.tone))}>{social.mark}</span>
                    <span className={styles.listText}>
                      <span className={styles.listLabel}>{social.name}</span>
                      <span className={cx(styles.socialStatus, isConnected && styles.socialConnected)}>
                        {isConnected ? `Connected · ${social.handle ?? social.name}` : "Not connected"}
                      </span>
                    </span>
                    <Button
                      size="sm"
                      variant={isConnected ? "outline" : "primary"}
                      onClick={() => setConnected((prev) => ({ ...prev, [social.name]: !isConnected }))}
                      aria-label={`${isConnected ? "Disconnect" : "Connect"} ${social.name}`}
                      className={styles.socialButton}
                    >
                      {isConnected ? "Disconnect" : "Connect"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </Panel>
        )}

        {section === "team" && (
          <Panel
            key="team"
            title="Team access"
            description="People at your practice who can see this portal."
            action={<Button variant="primary">Invite teammate</Button>}
          >
            <div className={styles.list}>
              {team.map((member) => (
                <div key={member.id} className={cx(styles.listRow, styles.wrap)}>
                  <Avatar name={member.name} tone={member.tone} size="lg" />
                  <span className={cx(styles.listText, styles.memberText)}>
                    <span className={styles.listLabel}>{member.name}</span>
                    <span className={styles.listSub}>{member.email}</span>
                  </span>
                  <SelectField
                    id={`role-${member.id}`}
                    label={`Role for ${member.name}`}
                    hideLabel
                    options={roles}
                    defaultValue={member.role}
                    className={styles.roleField}
                    controlClassName={styles.roleSelect}
                  />
                </div>
              ))}
            </div>
          </Panel>
        )}

        {section === "security" && (
          <Panel key="security" title="Security" description="Keep your practice’s lead data safe.">
            <div className={styles.list}>
              <ToggleList items={security} values={toggles} onToggle={toggle} />
              <div className={cx(styles.listRow, styles.wrap)}>
                <span className={styles.listText}>
                  <span className={styles.listLabel}>Password</span>
                  <span className={styles.listSub}>Manage it from your profile.</span>
                </span>
                <Link href={profileHref} className={styles.link}>
                  Go to Profile →
                </Link>
              </div>
            </div>
          </Panel>
        )}
      </div>
    </div>
  );
}
