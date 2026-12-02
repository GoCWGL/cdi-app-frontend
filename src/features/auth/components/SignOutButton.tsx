"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { routes } from "@/config/routes";
import { signOut } from "@/lib/auth/auth-client";
import styles from "./SignOutButton.module.scss";

/** Icon button that ends the session and returns to /login. */
export function SignOutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    await signOut();
    router.replace(routes.login);
    router.refresh();
  }

  return (
    <button type="button" onClick={onClick} disabled={pending} aria-label="Sign out" title="Sign out" className={styles.button}>
      <Icon name="logOut" size={18} />
    </button>
  );
}
