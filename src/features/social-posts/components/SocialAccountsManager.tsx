"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { FormFooter } from "@/components/ui/FormSection";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { toneClass } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import { disconnectSocialAccount, getPickOptions, pickSocialAccounts, startSocialConnect } from "../actions/social-media";
import { formatStamp, platformTone } from "../lib/post-meta";
import { socialPlatforms, type AccountCandidate, type PlatformAvailability, type SocialAccount, type SocialPlatform } from "../types";
import styles from "./SocialMedia.module.scss";

/** The networks a client can connect: TikTok and X are left out. */
const integrationPlatforms: readonly SocialPlatform[] = ["Facebook", "Instagram", "LinkedIn"];

const marks: Record<SocialPlatform, string> = { Instagram: "Ig", Facebook: "Fb", LinkedIn: "In", TikTok: "Tt", X: "X" };
/** What signing in connects, shown under a platform that isn't connected yet. */
const connects: Record<SocialPlatform, string> = {
  Facebook: "A Facebook Page you manage.",
  Instagram: "An Instagram professional account linked to a Facebook Page.",
  LinkedIn: "Your LinkedIn profile or a Company Page you admin.",
  TikTok: "Your TikTok account.",
  X: "Your X account.",
};

type Props = {
  clientId: string;
  accounts: SocialAccount[];
  platforms: PlatformAvailability[];
  /** An admin viewing the client's portal (sees setup hints instead of "Coming soon"). */
  isAdminView: boolean;
  /** The platforms listed, in order; Facebook, Instagram and LinkedIn when omitted. */
  only?: readonly SocialPlatform[];
};

type Banner = { tone: "success" | "error"; text: string } | null;

/**
 * One row per platform. Connect sends the browser to the platform's sign-in
 * page; it comes back here with ?connected, ?pick (choose among several
 * accounts) or ?social_error, which this reads once and clears from the URL.
 */
export function SocialAccountsManager({ clientId, accounts, platforms, isAdminView, only = integrationPlatforms }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const byPlatform = new Map(accounts.map((a) => [a.platform, a]));
  const available = new Map(platforms.map((p) => [p.platform, p.available]));
  const [banner, setBanner] = useState<Banner>(null);
  const [pickId, setPickId] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const connected = q.get("connected");
    const error = q.get("social_error");
    const pick = q.get("pick");
    if (!connected && !error && !pick) return;
    // Reading the result of a redirect once, then dropping it from the URL.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (error) setBanner({ tone: "error", text: error.slice(0, 300) });
    else if (connected) setBanner({ tone: "success", text: `${connected.split(",").join(" and ")} connected. Champion can now publish there.` });
    if (pick) setPickId(pick);
    /* eslint-enable react-hooks/set-state-in-effect */
    router.replace(pathname, { scroll: false });
  }, [router, pathname]);

  return (
    <>
      {banner && (
        <p className={cx(styles.banner, banner.tone === "error" ? styles.bannerError : styles.bannerSuccess)} role={banner.tone === "error" ? "alert" : "status"}>
          <Icon name={banner.tone === "error" ? "alert" : "checkCircle"} size={16} strokeWidth={2.2} />
          <span>{banner.text}</span>
          <button type="button" className={styles.bannerClose} aria-label="Dismiss" onClick={() => setBanner(null)}>
            <Icon name="close" size={14} strokeWidth={2.2} />
          </button>
        </p>
      )}
      <ul className={cx(styles.accounts, "u-rise u-delay-2")}>
        {only.map((platform) => (
          <AccountRow
            key={platform}
            clientId={clientId}
            platform={platform}
            account={byPlatform.get(platform)}
            available={available.get(platform) ?? false}
            isAdminView={isAdminView}
            returnTo={pathname}
          />
        ))}
      </ul>
      <p className={styles.footnote}>
        <Icon name="lock" size={13} strokeWidth={2.2} /> You sign in on the platform’s own page; Champion never sees your password. Disconnect any time here, or remove the app in the platform’s settings.
      </p>
      {pickId && (
        <AccountPicker
          clientId={clientId}
          pickId={pickId}
          onClose={() => setPickId(null)}
          onDone={(connected) => {
            setPickId(null);
            setBanner({ tone: "success", text: `${connected.join(" and ")} connected. Champion can now publish there.` });
            router.refresh();
          }}
        />
      )}
    </>
  );
}

type RowProps = { clientId: string; platform: SocialPlatform; account?: SocialAccount; available: boolean; isAdminView: boolean; returnTo: string };

function AccountRow({ clientId, platform, account, available, isAdminView, returnTo }: RowProps) {
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [pending, startTransition] = useTransition();
  const needsReconnect = account?.status === "Reconnect needed";

  const connect = () => {
    // Not switched on yet: say so here instead of a sign-in page that would fail.
    if (!available) {
      return setError(
        isAdminView
          ? `${platform} isn’t set up yet: add its app keys on the CRM Server (see docs/social-integrations.md), then connect again.`
          : `${platform} can’t be connected just yet: Champion is still finishing its setup. Please try again later.`,
      );
    }
    startTransition(async () => {
      const res = await startSocialConnect(clientId, platform, returnTo);
      if (!res.ok) return setError(res.error);
      window.location.assign(res.authorizeUrl);
    });
  };

  const disconnect = () => {
    if (!confirm) return setConfirm(true);
    startTransition(async () => {
      const res = await disconnectSocialAccount(clientId, platform);
      setConfirm(false);
      if (!res.ok) return setError(res.error);
      setError(null);
    });
  };

  return (
    <li className={cx(styles.account, needsReconnect && styles.accountWarn)}>
      <div className={styles.accountHead}>
        <span className={cx(styles.accountMark, toneClass(platformTone[platform]))} aria-hidden="true">
          {marks[platform]}
        </span>
        <span className={styles.accountText}>
          <strong>{platform}</strong>
          {account ? (
            <>
              <a href={account.url} target="_blank" rel="noopener noreferrer nofollow" className={styles.link}>
                {account.name}
                {account.handle && account.handle !== account.name ? ` · ${account.handle}` : ""} <Icon name="externalLink" size={12} strokeWidth={2.2} />
              </a>
              <span className={styles.accountSub}>
                {needsReconnect
                  ? account.statusDetail || "The platform stopped accepting the sign-in. Reconnect to keep publishing."
                  : `Connected by ${account.connectedBy}${account.connectedAt ? ` · ${formatStamp(account.connectedAt)}` : ""}`}
              </span>
            </>
          ) : !available && isAdminView ? (
            <span className={styles.accountSub}>Not set up yet: add this platform’s app keys on the CRM Server (see docs/social-integrations.md).</span>
          ) : (
            <span className={styles.accountSub}>{connects[platform]}</span>
          )}
        </span>
        {account && (
          <Badge tone={needsReconnect ? "warning" : "success"} size="sm">
            {account.status}
          </Badge>
        )}
        <span className={styles.actions}>
          {account && (
            <Button size="sm" variant={confirm ? "danger" : "outline"} onClick={disconnect} disabled={pending}>
              {confirm ? "Confirm disconnect" : "Disconnect"}
            </Button>
          )}
          {(!account || needsReconnect) && (
            <Button size="sm" variant="primary" icon="link" onClick={connect} disabled={pending}>
              {pending ? "Opening…" : needsReconnect ? "Reconnect" : `Connect ${platform}`}
            </Button>
          )}
        </span>
      </div>
      {error && (
        <p className={styles.accountError} role="alert">
          {error}
        </p>
      )}
    </li>
  );
}

/** After signing in to an account with several Pages or profiles: choose which one to connect, one per platform. */
function AccountPicker({ clientId, pickId, onClose, onDone }: { clientId: string; pickId: string; onClose: () => void; onDone: (connected: string[]) => void }) {
  const [options, setOptions] = useState<AccountCandidate[] | null>(null);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    let live = true;
    getPickOptions(clientId, pickId).then((res) => {
      if (!live) return;
      if (!res.ok) return setError(res.error);
      setOptions(res.options);
      // Preselect the first account of each platform.
      const first: Record<string, string> = {};
      for (const o of res.options) first[o.platform] ??= o.key;
      setChosen(first);
    });
    return () => {
      live = false;
    };
  }, [clientId, pickId]);

  const groups = socialPlatforms.map((platform) => ({ platform, items: (options ?? []).filter((o) => o.platform === platform) })).filter((g) => g.items.length > 0);

  const save = () => {
    const keys = Object.values(chosen).filter(Boolean);
    if (keys.length === 0) return setError("Choose an account to connect.");
    startTransition(async () => {
      const res = await pickSocialAccounts(clientId, pickId, keys);
      if (!res.ok) return setError(res.error);
      onDone(res.connected);
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Choose the accounts to connect"
      description="You manage more than one. Pick the one Champion should publish to on each platform."
      icon={<IconTile icon="link" tone="primary" size="lg" variant="solid" />}
      footer={
        <FormFooter status={error ? { tone: "error", content: error } : null}>
          <Button type="button" onClick={onClose}>
            Cancel
          </Button>
          <Button type="button" variant="primary" icon="check" onClick={save} disabled={pending || !options?.length}>
            {pending ? "Connecting…" : "Connect"}
          </Button>
        </FormFooter>
      }
    >
      {!options && !error && <p className={styles.accountSub}>Loading your accounts…</p>}
      <div className={styles.pickGroups}>
        {groups.map(({ platform, items }) => (
          <fieldset key={platform} className={styles.pickGroup}>
            <legend>{platform}</legend>
            {items.map((o) => (
              <label key={o.key} className={cx(styles.pickOption, chosen[platform] === o.key && styles.pickOptionOn)}>
                <input type="radio" name={`pick-${platform}`} checked={chosen[platform] === o.key} onChange={() => setChosen((c) => ({ ...c, [platform]: o.key }))} />
                <span className={styles.accountText}>
                  <strong>{o.name}</strong>
                  {o.handle && o.handle !== o.name && <span className={styles.accountSub}>{o.handle}</span>}
                </span>
              </label>
            ))}
            <label className={cx(styles.pickOption, !chosen[platform] && styles.pickOptionOn)}>
              <input type="radio" name={`pick-${platform}`} checked={!chosen[platform]} onChange={() => setChosen((c) => ({ ...c, [platform]: "" }))} />
              <span className={styles.accountSub}>Don’t connect {platform}</span>
            </label>
          </fieldset>
        ))}
      </div>
    </Modal>
  );
}
