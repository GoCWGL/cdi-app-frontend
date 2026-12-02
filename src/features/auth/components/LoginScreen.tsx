import { Suspense } from "react";
import { Card } from "@/components/ui/Card";
import { LoginForm } from "./LoginForm";
import styles from "./LoginScreen.module.scss";

/** Sign-in page shared by GoCWGL staff (admin portal) and clients (client portal). */
export function LoginScreen() {
  return (
    <div className={styles.page}>
      <Card padding="none" className={`${styles.card} u-rise`}>
        <div className={styles.brand}>
          <span className={styles.logo}>Go</span>
          <span className={styles.wordmark}>GoCWGL</span>
        </div>
        <div className={styles.heading}>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.lede}>One login for the GoCWGL CRM and your client portal.</p>
        </div>
        {/* The form reads ?next= from the URL, so it renders on the client. */}
        <Suspense>
          <LoginForm />
        </Suspense>
        <p className={styles.help}>
          Trouble signing in? Email <a href="mailto:support@gocwgl.com">support@gocwgl.com</a>
        </p>
      </Card>
    </div>
  );
}
