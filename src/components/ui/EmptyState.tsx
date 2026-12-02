import styles from "./EmptyState.module.scss";

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className={styles.empty} role="status">
      <span className={styles.title}>{title}</span>
      <span className={styles.description}>{description}</span>
    </div>
  );
}
