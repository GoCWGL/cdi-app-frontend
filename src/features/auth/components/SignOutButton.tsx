"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { startNavigationProgress } from "@/components/layout/NavigationProgress";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { routes } from "@/config/routes";
import { signOut } from "@/lib/auth/auth-client";
import styles from "./SignOutButton.module.scss";

type SignOutButtonProps = {
  /** "icon" for tight spots; "labeled" for top bars; "menu" for a row in a sidebar menu. */
  variant?: "icon" | "labeled" | "menu";
};

/** Ends the session and returns to /login. */
export function SignOutButton({ variant = "icon" }: SignOutButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    await signOut();
    startNavigationProgress();
    router.replace(routes.login);
    router.refresh();
  }

  if (variant === "labeled") {
    return (
      <Button variant="glass" icon="logOut" onClick={onClick} disabled={pending} className={styles.labeled}>
        {pending ? "Logging out…" : "Log out"}
      </Button>
    );
  }

  if (variant === "menu") {
    return (
      <button type="button" onClick={onClick} disabled={pending} className={styles.menu}>
        <Icon name="logOut" size={18} />
        <span>{pending ? "Logging out…" : "Log out"}</span>
      </button>
    );
  }

  return (
    <button type="button" onClick={onClick} disabled={pending} aria-label="Sign out" title="Sign out" className={styles.button}>
      <Icon name="logOut" size={18} />
    </button>
  );
}
