"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { startNavigationProgress } from "@/components/layout/NavigationProgress";
import { Icon } from "@/components/ui/Icon";
import { signIn } from "@/lib/auth/auth-client";
import { cx } from "@/utils/cx";
import styles from "./LoginForm.module.scss";

/** Email + password form. On success the server decides where the user lands (admin or client portal). */
export function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const result = await signIn(email, password, next);
    if (result.ok) {
      startNavigationProgress();
      router.replace(result.redirectTo);
      router.refresh();
      return;
    }
    setError(result.message);
    setPending(false);
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor="login-email" className={styles.label}>
          Email address
        </label>
        <div className={cx(styles.inputWrap, error && styles.invalid)}>
          <Icon name="mail" size={18} className={styles.leadIcon} />
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            placeholder="you@practice.com"
            className={styles.input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(error)}
          />
        </div>
      </div>

      <div className={styles.field}>
        <div className={styles.labelRow}>
          <label htmlFor="login-password" className={styles.label}>
            Password
          </label>
          <a href="mailto:support@championdentists.com?subject=Password%20reset" className={styles.forgot}>
            Forgot password?
          </a>
        </div>
        <div className={cx(styles.inputWrap, error && styles.invalid)}>
          <Icon name="lock" size={18} className={styles.leadIcon} />
          <input
            id="login-password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Enter your password"
            className={styles.input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={Boolean(error)}
          />
          <button
            type="button"
            className={cx(styles.reveal, showPassword && styles.revealOn)}
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            <Icon name="eye" size={18} />
          </button>
        </div>
      </div>

      {error && (
        <p role="alert" className={styles.error}>
          <Icon name="help" size={16} />
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className={styles.submit}>
        {pending ? (
          <>
            <span aria-hidden="true" className={styles.spinner} />
            Signing in…
          </>
        ) : (
          <>
            Sign in
            <Icon name="arrowRight" size={18} strokeWidth={2.2} className={styles.submitArrow} />
          </>
        )}
      </button>
    </form>
  );
}
