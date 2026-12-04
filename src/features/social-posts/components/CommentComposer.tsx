"use client";

import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import type { SimpleResult } from "../actions/social-posts";
import styles from "./SocialPosts.module.scss";

/** A box for adding a comment to a post's thread. */
export function CommentComposer({ onSubmit, placeholder = "Write a comment…" }: { onSubmit: (text: string) => Promise<SimpleResult>; placeholder?: string }) {
  const id = useId();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const send = () => {
    if (!text.trim()) return setError("Write a comment first.");
    startTransition(async () => {
      const res = await onSubmit(text);
      if (!res.ok) return setError(res.error);
      setText("");
      setError(null);
    });
  };

  return (
    <div className={styles.composer}>
      <label htmlFor={id} className="sr-only">
        Comment
      </label>
      <textarea
        id={id}
        className={styles.textarea}
        rows={2}
        value={text}
        placeholder={placeholder}
        onChange={(e) => (setText(e.target.value), setError(null))}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) send();
        }}
      />
      <div className={styles.composerRow}>
        {error ? (
          <span className={styles.error} role="alert">
            {error}
          </span>
        ) : (
          <span className={styles.hint}>⌘/Ctrl + Enter to send</span>
        )}
        <Button size="sm" icon="send" onClick={send} disabled={pending}>
          {pending ? "Sending…" : "Comment"}
        </Button>
      </div>
    </div>
  );
}
