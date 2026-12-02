import { PageHeader } from "@/components/layout/PageHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SelectField, TextField } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import type { PortalScope } from "@/types/portal";
import { getProfile } from "../api/get-profile";
import { ThemePicker } from "./ThemePicker";
import styles from "./ProfileScreen.module.scss";

/** Client portal profile. Server Component; only the theme picker is interactive. */
export async function ProfileScreen({ scope }: { scope: PortalScope }) {
  const profile = await getProfile(scope.clientId);

  return (
    <>
      <PageHeader title="Profile" description="Your personal details and sign-in settings." />

      <Card as="section" padding="none" className={`${styles.hero} u-rise u-delay-2`}>
        <span aria-hidden="true" className={styles.banner} />
        <Avatar name={profile.displayName} initials={profile.initials} tone="sky" size="xxl" className={styles.avatar} />
        <div className={styles.identity}>
          <h2 className={styles.name}>{profile.displayName}</h2>
          <span className={styles.muted}>
            {profile.role} · {profile.businessName}
          </span>
          <div className={styles.badges}>
            {profile.twoFactorEnabled && <Badge tone="success">Two-step verification on</Badge>}
            <Badge variant="tag">Portal member since {profile.memberSince}</Badge>
          </div>
        </div>
        <div className={styles.heroActions}>
          <Button variant="glass">Change photo</Button>
          <Button variant="glass">Remove</Button>
        </div>
      </Card>

      <div className={styles.row}>
        <Card as="section" padding="lg" className={`${styles.personal} u-rise u-delay-3`}>
          <h2 className={styles.sectionTitle}>Personal information</h2>
          <div className={styles.formGrid}>
            <TextField id="p-first" label="First name" defaultValue={profile.firstName} autoComplete="given-name" />
            <TextField id="p-last" label="Last name" defaultValue={profile.lastName} autoComplete="family-name" />
            <TextField id="p-email" label="Email" type="email" defaultValue={profile.email} autoComplete="email" />
            <TextField id="p-phone" label="Mobile" type="tel" defaultValue={profile.phone} autoComplete="tel" />
            <TextField id="p-title" label="Job title" defaultValue={profile.jobTitle} autoComplete="organization-title" />
            <SelectField id="p-tz" label="Time zone" options={profile.timeZones} defaultValue={profile.timeZone} />
          </div>
          <div className={styles.footer}>
            <Button variant="primary">Save profile</Button>
          </div>
        </Card>

        <div className={styles.side}>
          <Card as="section" padding="none" className={`${styles.sideCard} u-slide u-delay-4`}>
            <h2 className={styles.cardTitle}>Change password</h2>
            <TextField id="pw-cur" label="Current password" type="password" autoComplete="current-password" />
            <TextField id="pw-new" label="New password" type="password" placeholder="At least 12 characters" autoComplete="new-password" />
            <TextField id="pw-conf" label="Confirm new password" type="password" autoComplete="new-password" />
            <div className={styles.footer}>
              <Button variant="primary">Update password</Button>
            </div>
          </Card>
          <Card as="section" padding="none" className={`${styles.sideCard} ${styles.appearance} u-slide u-delay-5`}>
            <h2 className={styles.cardTitle}>Appearance</h2>
            <ThemePicker />
          </Card>
        </div>
      </div>

      <Card as="section" padding="none" className={`${styles.sessions} u-rise u-delay-5`}>
        <div className={styles.sessionsHead}>
          <h2 className={styles.cardTitle}>Where you’re signed in</h2>
          <Button variant="danger" size="md">
            Sign out of other devices
          </Button>
        </div>
        {profile.sessions.map((session) => (
          <div key={session.id} className={styles.session}>
            <span className={styles.deviceIcon}>
              <Icon name={session.kind === "phone" ? "smartphone" : "laptop"} />
            </span>
            <span className={styles.deviceText}>
              <span className={styles.deviceName}>{session.device}</span>
              <span className={styles.deviceWhere}>{session.location}</span>
            </span>
            {session.isCurrent ? (
              <Badge tone="success" className={styles.current}>
                {session.lastActive}
              </Badge>
            ) : (
              <span className={styles.lastActive}>{session.lastActive}</span>
            )}
          </div>
        ))}
      </Card>
    </>
  );
}
