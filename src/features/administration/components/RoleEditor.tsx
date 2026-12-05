"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Dot } from "@/components/ui/Dot";
import { Icon } from "@/components/ui/Icon";
import { Table } from "@/components/ui/Table";
import { cx } from "@/utils/cx";
import type { PermissionAction, RoleName, RolesData } from "../types";
import styles from "./RoleEditor.module.scss";

const actions: PermissionAction[] = ["view", "create", "edit", "delete"];

/** Role list plus an editable permission matrix. Saving is not wired to the API yet. */
export function RoleEditor({ modules, roles, memberCounts }: RolesData) {
  const [selected, setSelected] = useState<RoleName>(roles[2]?.name ?? roles[0].name);
  const [grants, setGrants] = useState(() => Object.fromEntries(roles.map((r) => [r.name, r.grants])) as Record<RoleName, Record<string, PermissionAction[]>>);
  const [dirty, setDirty] = useState(false);

  const role = roles.find((r) => r.name === selected) ?? roles[0];
  const current = grants[role.name];

  const toggle = (moduleId: string, action: PermissionAction) => {
    if (role.locked) return;
    setDirty(true);
    setGrants((prev) => {
      const has = prev[role.name][moduleId]?.includes(action) ?? false;
      let next: PermissionAction[];
      if (has) {
        // Removing "view" removes everything; other actions need view.
        next = action === "view" ? [] : prev[role.name][moduleId].filter((a) => a !== action);
      } else {
        next = Array.from(new Set([...(prev[role.name][moduleId] ?? []), action, "view" as const]));
      }
      return { ...prev, [role.name]: { ...prev[role.name], [moduleId]: actions.filter((a) => next.includes(a)) } };
    });
  };

  return (
    <div className={styles.layout}>
      <Card as="nav" aria-label="Roles" padding="none" className={`${styles.roles} u-rise u-delay-2`}>
        {roles.map((r) => (
          <button key={r.name} type="button" aria-current={r.name === selected ? "true" : undefined} onClick={() => setSelected(r.name)} className={cx(styles.role, r.name === selected && styles.roleOn)}>
            <span className={styles.roleTop}>
              <Dot tone={r.tone} size="md" />
              <span className={styles.roleName}>{r.name}</span>
              {r.locked && <Icon name="lock" size={13} strokeWidth={2.2} label="Locked" />}
              <span className={styles.roleCount}>{memberCounts[r.name]}</span>
            </span>
            <span className={styles.roleDescription}>{r.description}</span>
          </button>
        ))}
      </Card>

      <Card as="section" padding="none" className={`${styles.matrix} u-slide u-delay-3`} aria-labelledby="perm-title">
        <header className={styles.matrixHead}>
          <div>
            <h2 id="perm-title" className={styles.matrixTitle}>
              {role.name} permissions
            </h2>
            <p className={styles.matrixSub}>
              {role.locked ? `${role.description} ${memberCounts[role.name]} member${memberCounts[role.name] === 1 ? "" : "s"}.` : `${memberCounts[role.name]} member${memberCounts[role.name] === 1 ? "" : "s"} · changes apply the next time they load a page.`}
            </p>
          </div>
          {!role.locked && (
            <div className={styles.headActions}>
              {dirty && (
                <Badge tone="warning" size="sm">
                  Unsaved changes
                </Badge>
              )}
              <Button size="sm" variant="primary" disabled={!dirty} onClick={() => setDirty(false)}>
                Save
              </Button>
            </div>
          )}
        </header>
        <Table minWidth={560}>
          <thead>
            <tr>
              <th>Module</th>
              {actions.map((a) => (
                <th key={a} className={styles.center}>
                  {a[0].toUpperCase() + a.slice(1)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {modules.map((m) => (
              <tr key={m.id} className={styles.row}>
                <td>
                  <span className={styles.module}>
                    <Icon name={m.icon} size={17} />
                    {m.label}
                  </span>
                </td>
                {actions.map((a) => {
                  const on = current[m.id]?.includes(a) ?? false;
                  return (
                    <td key={a} className={styles.center}>
                      <input
                        type="checkbox"
                        className={styles.checkbox}
                        checked={on}
                        disabled={role.locked}
                        onChange={() => toggle(m.id, a)}
                        aria-label={`${role.name}: ${a} ${m.label}`}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </div>
  );
}
