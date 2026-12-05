import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Table } from "@/components/ui/Table";
import { avatarTone, type Tone } from "@/components/ui/tone";
import { features, SUPER_ADMIN } from "@/lib/auth/access";
import { getTeamMembers, type StaffMember } from "../api/get-team";
import { EditMemberButton, InviteMemberButton } from "./TeamMemberModal";
import styles from "./TeamScreen.module.scss";

const statusTone: Record<StaffMember["status"], Tone> = { Active: "success", Invited: "warning", Inactive: "neutral" };
const featureLabel = new Map<string, string>(features.map((f) => [f.id, f.label]));

const lastActive = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Never";

/** Champion staff with access to the admin portal. Super Admins only (proxy.ts and the CRM Server check). */
export async function TeamScreen({ currentUserId }: { currentUserId: string }) {
  const members = await getTeamMembers();
  const count = (pred: (m: StaffMember) => boolean) => members.filter(pred).length;

  return (
    <>
      <PageHeader
        breadcrumb={["Account", "Team Members"]}
        title="Team Members"
        description="Everyone at Champion who can sign in to the admin portal. Super Admins control everything; Admins only see the features assigned to them."
        actions={<InviteMemberButton />}
      />

      <section className={styles.summary}>
        <Card padding="sm" lift delayMs={120} className={styles.stat}>
          <span className={styles.statLabel}>Super Admins</span>
          <span className={styles.statValue}>{count((m) => m.role === SUPER_ADMIN && m.status !== "Inactive")}</span>
          <span className={styles.statSub}>Full control, including the team</span>
        </Card>
        <Card padding="sm" lift delayMs={180} className={styles.stat}>
          <span className={styles.statLabel}>Admins</span>
          <span className={styles.statValue}>{count((m) => m.role !== SUPER_ADMIN && m.status !== "Inactive")}</span>
          <span className={styles.statSub}>Assigned features only</span>
        </Card>
        <Card padding="sm" lift delayMs={240} className={styles.stat}>
          <span className={styles.statLabel}>Pending invites</span>
          <span className={styles.statValue}>{count((m) => m.status === "Invited")}</span>
          <span className={styles.statSub}>Haven’t signed in yet</span>
        </Card>
      </section>

      <Card padding="xs" className="u-rise u-delay-3">
        <Table minWidth={780}>
          <thead>
            <tr>
              <th>Member</th>
              <th>Role</th>
              <th>Features</th>
              <th>Status</th>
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
                    <Avatar name={m.name} tone={avatarTone(i)} size="lg" />
                    <span className={styles.stack}>
                      <span className={styles.strong}>
                        {m.name} {m.id === currentUserId && <Badge tone="info" size="sm">You</Badge>}
                      </span>
                      <span className={styles.sub}>{[m.title, m.email].filter(Boolean).join(" · ")}</span>
                    </span>
                  </span>
                </td>
                <td>
                  <Badge tone={m.role === SUPER_ADMIN ? "primary" : "violet"} size="sm">
                    {m.role}
                  </Badge>
                </td>
                <td className={styles.muted}>
                  {m.role === SUPER_ADMIN
                    ? "Everything"
                    : m.permissions.length
                      ? m.permissions.map((p) => featureLabel.get(p) ?? p).join(", ")
                      : "None yet"}
                </td>
                <td>
                  <Badge tone={statusTone[m.status]} size="sm">
                    {m.status}
                  </Badge>
                </td>
                <td className={styles.muted}>{lastActive(m.lastActive)}</td>
                <td className={styles.action}>
                  <EditMemberButton member={m} isSelf={m.id === currentUserId} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
