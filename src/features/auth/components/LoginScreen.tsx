import Image from "next/image";
import { Suspense } from "react";
import championLogo from "@/assets/brand/champion-logo.webp";
import { Icon } from "@/components/ui/Icon";
import { LoginBackdrop } from "./LoginBackdrop";
import { LoginForm } from "./LoginForm";
import { LoginShowcase } from "./LoginShowcase";
import styles from "./LoginScreen.module.scss";

/** Sign-in page shared by Champion Dentists & Doctors staff (admin portal) and clients (client portal). */
export function LoginScreen() {
  return (
    <div className={styles.page}>
      {/* One moving background behind both columns. */}
      <LoginBackdrop />
      <div className={styles.layout}>
        <Image
          src={championLogo}
          alt="Champion Dentists & Doctors"
          className={`${styles.logo} u-rise`}
          sizes="220px"
          loading="eager"
        />
        <div className={styles.columns}>
          {/* Brand copy. Hidden on small screens. */}
          <LoginShowcase />

          <main className={styles.formSide}>
            <div className={`${styles.card} u-rise`}>
              <div className={styles.heading}>
                <span className={styles.badge}>
                  <Icon name="shield" size={20} />
                </span>
                <h1 className={styles.title}>Welcome back</h1>
                <p className={styles.lede}>Sign in to your Champion Dentists &amp; Doctors account.</p>
              </div>
              {/* The form reads ?next= from the URL, so it renders on the client. */}
              <Suspense>
                <LoginForm />
              </Suspense>
              <div className={styles.cardFoot}>
                <span className={styles.secure}>
                  <Icon name="lock" size={13} />
                  Secure sign-in
                </span>
                <span>
                  Need help? <a href="mailto:support@championdentists.com">Contact support</a>
                </span>
              </div>
            </div>
          </main>
        </div>
      </div>

      <footer className={styles.foot}>
        Champion Dentists &amp; Doctors ·{" "}
        <a href="https://www.championdentists.com" target="_blank" rel="noreferrer">
          championdentists.com
        </a>{" "}
        ·{" "}
        <a href="tel:8888738890">
          <Icon name="phone" size={12} /> (888) 873-8890
        </a>
      </footer>
    </div>
  );
}
