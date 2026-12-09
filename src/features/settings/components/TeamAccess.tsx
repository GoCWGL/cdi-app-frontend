"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import type { Tone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { TEAM_INVITE_LIMIT, type TeamMember, type TeamRole } from "../types";
import { InviteTeammateModal, type TeammateInvite } from "./InviteTeammateModal";
import { SettingsPanel } from "./SettingsPanel";
import styles from "./SettingsWorkspace.module.scss";

const inviteRoles: TeamRole[] = ["Manager", "Viewer"];
const INVITE_TONES: Tone[] = ["violet", "teal", "amber", "pink", "indigo", "green"];

/**
 * Team access: the owner plus up to TEAM_INVITE_LIMIT invited teammates.
 * Pending invites hold a seat until they are cancelled.
 * TODO(api): POST /portal/team/invites, DELETE /portal/team/{id}, PATCH role. Changes are local until then.
 */
export function TeamAccess({ initialTeam }: { initialTeam: TeamMember[] }) {
  const [team, setTeam] = useState(initialTeam);
  const [inviting, setInviting] = useState(false);
  const [justInvited, setJustInvited] = useState<string | null>(null);

  const seatsUsed = team.filter((m) => m.role !== "Owner").length;
  const full = seatsUsed >= TEAM_INVITE_LIMIT;

  const invite = ({ name, email, role }: TeammateInvite) => {
    const id = `invite-${Date.now()}`;
    setTeam((prev) => [...prev, { id, name, email, role, tone: INVITE_TONES[prev.length % INVITE_TONES.length], status: "invited" }]);
    setJustInvited(email);
    setInviting(false);
  };

  const remove = (member: TeamMember) => {
    setTeam((prev) => prev.filter((m) => m.id !== member.id));
    if (justInvited === member.email) setJustInvited(null);
  };
  const setRole = (id: string, role: TeamRole) => setTeam((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));

  return (
    <SettingsPanel
      title="Team access"
      description={`People at your practice who can see this portal. Invite up to ${TEAM_INVITE_LIMIT} teammates.`}
      action={
        <div className={styles.teamAction}>
          <span className={cx(styles.seatPill, full && styles.seatPillFull)}>
            {seatsUsed}/{TEAM_INVITE_LIMIT} seats used
          </span>
          <Button variant="primary" icon="userPlus" onClick={() => setInviting(true)} disabled={full} title={full ? "All team seats are in use" : undefined}>
            Invite teammate
          </Button>
        </div>
      }
    >
      {justInvited && (
        <div className={styles.notice} role="status">
          <Icon name="checkCircle" size={16} strokeWidth={2.2} />
          <span>
            Invite sent to <strong>{justInvited}</strong>.
          </span>
          <button type="button" className={styles.noticeClose} onClick={() => setJustInvited(null)} aria-label="Dismiss">
            <Icon name="close" size={14} strokeWidth={2} />
          </button>
        </div>
      )}

      <div className={styles.list}>
        {team.map((member) => {
          const owner = member.role === "Owner";
          const pending = member.status === "invited";
          return (
            <div key={member.id} className={cx(styles.listRow, styles.wrap)}>
              <Avatar name={member.name} tone={member.tone} size="lg" />
              <span className={cx(styles.listText, styles.memberText)}>
                <span className={styles.memberName}>
                  <span className={styles.listLabel}>{member.name}</span>
                  {pending && (
                    <Badge tone="warning" size="sm">
                      Invite pending
                    </Badge>
                  )}
                </span>
                <span className={styles.listSub}>{member.email}</span>
              </span>
              {owner ? (
                <Badge tone="primary" variant="tag" className={styles.ownerBadge}>
                  Owner
                </Badge>
              ) : (
                <>
                  <SelectField
                    id={`role-${member.id}`}
                    label={`Role for ${member.name}`}
                    hideLabel
                    options={inviteRoles}
                    value={member.role}
                    onChange={(e) => setRole(member.id, e.target.value as TeamRole)}
                    className={styles.roleField}
                    controlClassName={styles.roleSelect}
                  />
                  <Button size="sm" variant="outline" onClick={() => remove(member)}>
                    {pending ? "Cancel invite" : "Remove"}
                  </Button>
                </>
              )}
            </div>
          );
        })}

        {!full && (
          <button type="button" className={styles.inviteRow} onClick={() => setInviting(true)}>
            <span className={styles.inviteIcon}>
              <Icon name="plus" size={16} strokeWidth={2.2} />
            </span>
            <span className={styles.listText}>
              <span className={styles.listLabel}>Add a teammate</span>
              <span className={styles.listSub}>
                {TEAM_INVITE_LIMIT - seatsUsed} of {TEAM_INVITE_LIMIT} seats still available
              </span>
            </span>
          </button>
        )}
      </div>

      <InviteTeammateModal
        open={inviting}
        onClose={() => setInviting(false)}
        onInvite={invite}
        seatsUsed={seatsUsed}
        takenEmails={team.map((m) => m.email.toLowerCase())}
      />
    </SettingsPanel>
  );
}
