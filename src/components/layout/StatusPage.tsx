import type { ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import styles from "./StatusPage.module.scss";

/** Full-page message used by not-found and error boundaries. */
export function StatusPage({ code, title, message, actions }: { code: string; title: string; message: string; actions: ReactNode }) {
  return (
    <div className={styles.page}>
      <Card padding="lg" className={styles.card}>
        <span className={styles.code}>{code}</span>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.message}>{message}</p>
        <div className={styles.actions}>{actions}</div>
      </Card>
    </div>
  );
}
