"use client";

import { useState, type FormEvent } from "react";
import { SearchField } from "@/components/ui/SearchField";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { avatarTone } from "@/components/ui/tone";
import { cx } from "@/utils/cx";
import type { Channel, Conversation } from "../types";
import styles from "./Inbox.module.scss";

/** Conversation list, the open thread and a composer. Sending is local until the API exists. */
export function Inbox({ conversations: initial }: { conversations: Conversation[] }) {
  const [conversations, setConversations] = useState(initial);
  const [openId, setOpenId] = useState(initial[0]?.id);
  const [draft, setDraft] = useState("");
  const [channel, setChannel] = useState<Channel>("SMS");
  const [query, setQuery] = useState("");

  const open = conversations.find((c) => c.id === openId);
  const openIndex = conversations.findIndex((c) => c.id === openId);
  const q = query.trim().toLowerCase();
  const listed = conversations.filter((c) => !q || `${c.name} ${c.preview}`.toLowerCase().includes(q));

  const select = (id: string) => {
    setOpenId(id);
    setConversations((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  };

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || !open) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === open.id
          ? {
              ...c,
              preview: `You: ${text}`,
              time: "Now",
              messages: [...c.messages, { id: `local-${c.messages.length}`, from: "us", text, time: "Just now", channel }],
            }
          : c,
      ),
    );
    setDraft("");
  };

  return (
    <Card padding="none" className={`${styles.inbox} u-rise u-delay-3`}>
      <div className={styles.list}>
        <div className={styles.listHead}>
          <SearchField id="inbox-search" label="Search conversations" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <ul className={styles.threads}>
          {listed.map((c) => {
            const i = conversations.indexOf(c);
            return (
              <li key={c.id}>
                <button type="button" onClick={() => select(c.id)} aria-current={c.id === openId ? "true" : undefined} className={cx(styles.thread, c.id === openId && styles.threadOn)}>
                  <Avatar name={c.name} tone={avatarTone(i)} size="lg" />
                  <span className={styles.threadText}>
                    <span className={styles.threadTop}>
                      <span className={styles.threadName}>{c.name}</span>
                      <span className={styles.threadTime}>{c.time}</span>
                    </span>
                    <span className={styles.threadBottom}>
                      <span className={cx(styles.preview, c.unread > 0 && styles.previewUnread)}>{c.preview}</span>
                      {c.unread > 0 && (
                        <span className={styles.unread}>
                          {c.unread}
                          <span className="sr-only"> unread</span>
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {open && (
        <section className={styles.conversation} aria-label={`Conversation with ${open.name}`}>
          <header className={styles.convHead}>
            <Avatar name={open.name} tone={avatarTone(openIndex)} size="lg" />
            <span className={styles.convText}>
              <span className={styles.convName}>
                {open.name} <Badge size="sm">{open.tag}</Badge>
              </span>
              <span className={styles.convSub}>{open.phone}</span>
            </span>
            <Button size="sm" icon="phone" aria-label={`Call ${open.name}`}>
              Call
            </Button>
            <Button size="sm" icon="user">
              Profile
            </Button>
          </header>

          <ol className={styles.messages}>
            {open.messages.map((m) => (
              <li key={m.id} className={cx(styles.message, m.from === "us" ? styles.ours : styles.theirs)}>
                <span className={styles.bubble}>{m.text}</span>
                <span className={styles.meta}>
                  {m.channel === "Email" && <Icon name="mail" size={11} strokeWidth={2.2} />}
                  {m.time}
                  {m.from === "us" && <Icon name="checkDouble" size={12} strokeWidth={2.2} label="Delivered" />}
                </span>
              </li>
            ))}
          </ol>

          <form className={styles.composer} onSubmit={send}>
            <SegmentedControl
              ariaLabel="Send as"
              variant="muted"
              size="sm"
              value={channel}
              onChange={setChannel}
              options={[
                { value: "SMS", label: "SMS" },
                { value: "Email", label: "Email" },
              ]}
            />
            <label htmlFor="composer" className="sr-only">
              Message to {open.name}
            </label>
            <input id="composer" className={styles.input} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={`Write a ${channel === "SMS" ? "text" : "email"} to ${open.name.split(" ")[0]}…`} autoComplete="off" />
            <Button type="submit" variant="primary" icon="send" disabled={!draft.trim()}>
              Send
            </Button>
          </form>
        </section>
      )}
    </Card>
  );
}
