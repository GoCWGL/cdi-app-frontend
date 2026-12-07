"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { IconTile } from "@/components/ui/IconTile";
import { Modal } from "@/components/ui/Modal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { hostedUrl, htmlEmbed, iframeEmbed, submitUrl, TRAP_FIELD } from "../lib/embed-code";
import { contactTargets, type CrmForm } from "../types";
import styles from "./EmbedCodeModal.module.scss";

type Kind = "html" | "iframe" | "link";

const kinds = [
  { value: "html", label: "HTML form" },
  { value: "iframe", label: "iframe" },
  { value: "link", label: "Link" },
] as const;

const about: Record<Kind, string> = {
  html: "Paste where the form should appear. It takes your site’s fonts and styles, and works without JavaScript.",
  iframe: "Shows the hosted form, styled for you. Views are counted, so conversion is tracked.",
  link: "Share it in emails, ads or social posts.",
};

const targetLabel = Object.fromEntries(contactTargets.map((t) => [t.value, t.label]));

/** Embed code for a form, plus which input names fill which contact fields. */
export function EmbedCodeModal({ form, onClose }: { form: CrmForm | null; onClose: () => void }) {
  const [kind, setKind] = useState<Kind>("html");
  // Only rendered once a form is picked (in the browser), so window is there.
  const origin = typeof window === "undefined" ? "" : window.location.origin;
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const code = !form || !origin ? "" : kind === "html" ? htmlEmbed(form, origin) : kind === "iframe" ? iframeEmbed(form, origin) : hostedUrl(origin, form.id);
  const mapped = form?.fields.filter((f) => f.mapsTo) ?? [];

  const copy = async () => {
    await navigator.clipboard.writeText(code).catch(() => undefined);
    setCopied(true);
  };

  return (
    <Modal
      open={!!form}
      onClose={onClose}
      size="lg"
      title={`Embed “${form?.name ?? ""}”`}
      description="Everyone who submits is added to Contacts as a Lead, or tagged if they’re already there."
      icon={<IconTile icon="link" tone="violet" />}
      footer={
        <>
          {form && (
            <Button href={hostedUrl(origin, form.id)} target="_blank" rel="noreferrer" variant="glass" size="md" icon="externalLink" className={styles.preview}>
              Open form
            </Button>
          )}
          <Button type="button" variant="glass" size="md" onClick={onClose}>
            Done
          </Button>
          <Button type="button" variant="primary" size="md" icon={copied ? "check" : "copy"} onClick={copy} disabled={!code}>
            {copied ? "Copied" : "Copy code"}
          </Button>
        </>
      }
    >
      {form && (
        <div className={styles.body}>
          {form.status !== "Live" && (
            <p className={styles.warn} role="status">
              <Icon name="alert" size={14} strokeWidth={2} /> This form is {form.status.toLowerCase()}. Set it to Live before it can take submissions.
            </p>
          )}

          <SegmentedControl options={kinds} value={kind} onChange={setKind} ariaLabel="Embed type" variant="muted" size="sm" />
          <p className={styles.about}>{about[kind]}</p>
          <textarea
            className={styles.code}
            readOnly
            value={code}
            rows={kind === "html" ? 14 : 3}
            spellCheck={false}
            aria-label="Embed code"
            onFocus={(e) => e.currentTarget.select()}
          />

          <section className={styles.mapping}>
            <h3 className={styles.mapTitle}>
              <Icon name="target" size={14} strokeWidth={2} /> Already have a form on your site?
            </h3>
            <p className={styles.about}>
              Point it at <code>{origin && submitUrl(origin, form.id)}</code> with <code>method=&quot;post&quot;</code>, and give its inputs these
              names:
            </p>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Input name</th>
                  <th>Field</th>
                  <th>Fills contact’s</th>
                </tr>
              </thead>
              <tbody>
                {form.fields.map((f) => (
                  <tr key={f.key}>
                    <td>
                      <code>{f.key}</code>
                    </td>
                    <td>
                      {f.label}
                      {f.required && <span className={styles.req}> required</span>}
                    </td>
                    <td className={f.mapsTo ? styles.on : styles.off}>{f.mapsTo ? targetLabel[f.mapsTo] : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {mapped.length === 0 && <p className={styles.warn}>No field fills a contact yet. Edit the form and set “Saves to” on the name fields.</p>}
            <p className={styles.note}>
              Add a hidden, empty <code>{TRAP_FIELD}</code> input to catch spam bots. Names are matched without regard to case.
            </p>
          </section>
        </div>
      )}
    </Modal>
  );
}
