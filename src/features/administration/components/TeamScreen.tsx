import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Table } from "@/components/ui/Table";
import { avatarTone, type Tone } from "@/components/ui/tone";
import { routes } from "@/config/routes";
import { getTeam } from "../api/get-administration";
import type { RoleName } from "../types";
import styles from "./TeamScreen.module.scss";

const roleTone: Record<RoleName, Tone> = { Owner: "primary", Admin: "violet", "Outreach manager": "info", Coordinator: "teal", Billing: "amber" };

/** Champion staff with access to the admin portal. */
export async function TeamScreen() {
  const { seats, members } = await getTeam();
  const invited = members.filter((m) => m.status === "Invited").length;
  const without2fa = members.filter((m) => m.status === "Active" && !m.twoFactor).length;

  return (
    <>
      <PageHeader
        breadcrumb={["Account", "Team Members"]}
        title="Team Members"
        description="Everyone at Champion who can sign in to the admin portal, their role and the practices they look after."
        actions={
          <>
            <Button variant="glass" icon="shield" href={routes.admin.roles}>
              Manage roles
            </Button>
            <Button variant="primary" icon="userPlus" raised>
              Invite member
            </Button>
          </>
        }
      />

      <section className={styles.summary}>
        <Card padding="sm" lift delayMs={120} className={styles.stat}>
          <span className={styles.statLabel}>Seats</span>
          <span className={styles.statValue}>
            {seats.used}
            <span className={styles.statOf}> / {seats.total}</span>
          </span>
          <ProgressBar value={(seats.used / seats.total) * 100} size="sm" delayMs={300} />
        </Card>
        <Card padding="sm" lift delayMs={180} className={styles.stat}>
          <span className={styles.statLabel}>Pending invites</span>
          <span className={styles.statValue}>{invited}</span>
          <span className={styles.statSub}>Invites expire after 7 days</span>
        </Card>
        <Card padding="sm" lift delayMs={240} className={styles.stat}>
          <span className={styles.statLabel}>Two-step verification</span>
          <span className={styles.statValue}>{without2fa === 0 ? "All set" : `${without2fa} missing`}</span>
          <span className={styles.statSub}>{without2fa ? "Ask them to turn it on in their profile" : "Every active member is protected"}</span>
        </Card>
      </section>

      <Card padding="xs" className="u-rise u-delay-3">
        <Table minWidth={780}>
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              <th>Practices</th>
              <th>2-step</th>
              <th>Last active</th>
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((m, i) => (
              <tr key={m.id} className={styles.row}>
                <td>
                  <span className={styles.person}>
                    <Avatar name={m.name} tone={avatarTone(i)} size="lg" online={m.lastActive === "Now"} />
                    <span className={styles.stack}>
                      <span className={styles.strong}>
                        {m.name} {m.status === "Invited" && <Badge tone="warning" size="sm">Invited</Badge>}
                      </span>
                      <span className={styles.sub}>
                        {m.title} · {m.email}
                      </span>
                    </span>
                  </span>
                </td>
                <td>
                  <Badge tone={roleTone[m.role]} size="sm">
                    {m.role}
                  </Badge>
                </td>
                <td className={styles.num}>{m.clients || "—"}</td>
                <td>
                  {m.twoFactor ? (
                    <Icon name="checkCircle" size={17} strokeWidth={2} className={styles.ok} label="On" />
                  ) : (
                    <Icon name="alert" size={17} strokeWidth={2} className={styles.warn} label="Off" />
                  )}
                </td>
                <td className={styles.muted}>{m.lastActive}</td>
                <td className={styles.action}>
                  {m.status === "Invited" ? (
                    <Button size="sm" icon="send">
                      Resend
                    </Button>
                  ) : (
                    <Button size="sm" icon="edit" aria-label={`Edit ${m.name}`}>
                      Edit
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
