"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { checkTaskNotices, markNotificationRead, type TaskNotice } from "../actions/notifications";
import styles from "./TaskAlerts.module.scss";

const INTERVAL_MS = 30_000;
const SHOW_MS = 12_000;
const MAX_SHOWN = 3;

/**
 * Tells the signed-in teammate about a task assigned to them while the app is open:
 * checks every 30 seconds (and when the tab comes back into view), pops an alert for
 * each new task notice and refreshes the page so the sidebar badges and task lists catch up.
 * Notices that were already unread when the app opened only show in the badge.
 * TODO(api): swap the polling for a push (SSE/WebSocket) from the CRM Server if it offers one.
 */
export function TaskAlerts() {
  const router = useRouter();
  const seen = useRef<Set<string> | null>(null);
  const unread = useRef<number | null>(null);
  const busy = useRef(false);
  const [alerts, setAlerts] = useState<TaskNotice[]>([]);

  const dismiss = useCallback((id: string) => setAlerts((prev) => prev.filter((a) => a.id !== id)), []);

  useEffect(() => {
    const check = async () => {
      if (busy.current || document.visibilityState !== "visible") return;
      busy.current = true;
      try {
        const res = await checkTaskNotices();
        if (!res) return;
        const first = seen.current === null;
        const fresh = first ? [] : res.tasks.filter((t) => !seen.current!.has(t.id));
        seen.current = new Set([...(seen.current ?? []), ...res.tasks.map((t) => t.id)]);
        if (fresh.length) setAlerts((prev) => [...fresh, ...prev].slice(0, MAX_SHOWN));
        // New notices (task or otherwise) → refresh badges and lists.
        if (!first && res.unread !== unread.current) router.refresh();
        unread.current = res.unread;
      } finally {
        busy.current = false;
      }
    };
    void check();
    const timer = window.setInterval(check, INTERVAL_MS);
    document.addEventListener("visibilitychange", check);
    window.addEventListener("focus", check);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener("focus", check);
    };
  }, [router]);

  return (
    <div className={styles.region} role="status" aria-live="polite">
      {alerts.map((a) => (
        <Alert key={a.id} notice={a} onDismiss={dismiss} onOpen={() => void markNotificationRead(a.id)} />
      ))}
    </div>
  );
}

function Alert({ notice, onDismiss, onOpen }: { notice: TaskNotice; onDismiss: (id: string) => void; onOpen: () => void }) {
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => onDismiss(notice.id), SHOW_MS);
    return () => window.clearTimeout(timer);
  }, [paused, notice.id, onDismiss]);

  return (
    <div className={styles.alert} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <span className={styles.icon} aria-hidden="true">
        <Icon name="checkSquare" size={16} strokeWidth={2.2} />
      </span>
      <span className={styles.text}>
        <span className={styles.eyebrow}>New task for you</span>
        <span className={styles.title}>{notice.title}</span>
        {notice.body && <span className={styles.body}>{notice.body}</span>}
        <Link
          href={notice.link || "/admin/tasks"}
          className={styles.open}
          onClick={() => {
            onOpen();
            onDismiss(notice.id);
          }}
        >
          View task
          <Icon name="arrowRight" size={13} strokeWidth={2.4} />
        </Link>
      </span>
      <button type="button" className={styles.close} onClick={() => onDismiss(notice.id)} aria-label="Dismiss">
        <Icon name="close" size={14} strokeWidth={2} />
      </button>
      {!paused && <span className={styles.timer} aria-hidden="true" style={{ animationDuration: `${SHOW_MS}ms` }} />}
    </div>
  );
}
