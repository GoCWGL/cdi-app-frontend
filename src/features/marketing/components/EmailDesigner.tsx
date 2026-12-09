"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, useTransition, type DragEvent } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { routes } from "@/config/routes";
import { cx } from "@/utils/cx";
import { duplicateCampaign, sendCampaign, sendTestEmail, unscheduleCampaign, updateCampaign } from "../actions/campaigns";
import {
  BLOCK_DRAG_TYPE,
  blockMeta,
  duplicateBlock,
  fontStacks,
  isBlockDrag,
  mergeTags,
  newBlock,
  placeBlock,
  previewText,
  readBlockDrag,
  renderEmailHtml,
  toDesign,
  type BlockDrag,
  type DropPlace,
} from "../lib/email-design";
import type { CampaignDetail, EmailBlock, EmailBlockType, EmailCampaignEditorData, EmailDesign, EmailFont, EmailStyles, SenderSettings } from "../types";
import { BlockEditor, ColorField, Field } from "./BlockEditor";
import { SendCampaignModal, TestEmailModal } from "./CampaignSendModals";
import { statusTone } from "./CampaignsWorkspace";
import { EmailPreview } from "./EmailPreview";
import styles from "./EmailDesigner.module.scss";

type Tab = "content" | "style" | "settings";
type Details = Pick<CampaignDetail, "name" | "subject" | "preheader" | "fromName" | "fromEmail" | "replyTo" | "audienceAll" | "tagIds">;

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const when = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const detailsOf = (c: CampaignDetail): Details => ({
  name: c.name,
  subject: c.subject,
  preheader: c.preheader,
  fromName: c.fromName,
  fromEmail: c.fromEmail,
  replyTo: c.replyTo,
  audienceAll: c.audienceAll,
  tagIds: c.tagIds,
});

/** Design an email block by block, set who it's from and to, test it, then send or schedule it. */
export function EmailDesigner({ campaign: initial, audience, sender }: EmailCampaignEditorData) {
  const router = useRouter();
  const [campaign, setCampaign] = useState(initial);
  const [details, setDetails] = useState<Details>(() => detailsOf(initial));
  // The design plus its undo and redo steps, changed together.
  const [history, setHistory] = useState<{ design: EmailDesign; past: EmailDesign[]; future: EmailDesign[]; at: number }>(() => ({
    design: toDesign(initial.design),
    past: [],
    future: [],
    at: 0,
  }));
  const { design, past, future } = history;
  const [selected, setSelected] = useState<string | null>(null);
  // Drag and drop in the block list: the block being dragged, and where it would land.
  const [dragging, setDragging] = useState<string | null>(null);
  const [listDrop, setListDrop] = useState<{ id: string | null; place: DropPlace } | null>(null);
  const [tab, setTab] = useState<Tab>("content");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [dirty, setDirty] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [modal, setModal] = useState<"test" | "send" | null>(null);
  const [pending, startTransition] = useTransition();

  const locked = campaign.status === "Sent" || campaign.status === "Sending";
  const html = useMemo(() => renderEmailHtml(design, { subject: details.subject, preheader: details.preheader }), [design, details.subject, details.preheader]);
  const block = design.blocks.find((b) => b.id === selected) ?? null;

  // Fresh server data (router.refresh while sending) replaces the local copy.
  const [seen, setSeen] = useState(initial);
  if (seen !== initial) {
    setSeen(initial);
    setCampaign(initial);
  }
  useEffect(() => {
    if (campaign.status !== "Sending") return;
    const timer = setInterval(() => router.refresh(), 4000);
    return () => clearInterval(timer);
  }, [campaign.status, router]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 4500);
    return () => clearTimeout(timer);
  }, [notice]);

  // Warn before leaving with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // ---- Editing ------------------------------------------------------------------

  /** Changes the design, keeping an undo step (typing bursts count as one step). */
  const edit = useCallback((change: (d: EmailDesign) => EmailDesign, coalesce = false) => {
    const now = Date.now();
    setHistory((h) => ({
      design: change(h.design),
      past: coalesce && now - h.at < 1000 ? h.past : [...h.past.slice(-49), h.design],
      future: [],
      at: now,
    }));
    setDirty(true);
  }, []);

  const undo = useCallback(() => {
    setHistory((h) => (h.past.length ? { design: h.past[h.past.length - 1], past: h.past.slice(0, -1), future: [h.design, ...h.future], at: 0 } : h));
    setDirty(true);
  }, []);

  const redo = useCallback(() => {
    setHistory((h) => (h.future.length ? { design: h.future[0], past: [...h.past, h.design], future: h.future.slice(1), at: 0 } : h));
    setDirty(true);
  }, []);

  const setDetail = <K extends keyof Details>(key: K, value: Details[K]) => {
    setDetails((s) => ({ ...s, [key]: value }));
    setDirty(true);
  };

  const patchBlock = (id: string, patch: Record<string, unknown>) =>
    edit((d) => ({ ...d, blocks: d.blocks.map((b) => (b.id === id ? ({ ...b, ...patch } as EmailBlock) : b)) }), true);

  const setStyle = <K extends keyof EmailStyles>(key: K, value: EmailStyles[K]) => edit((d) => ({ ...d, styles: { ...d.styles, [key]: value } }), true);

  const addBlock = (type: EmailBlockType) => {
    const b = newBlock(type, design.styles);
    edit((d) => {
      const blocks = [...d.blocks];
      // After the selected block, else just above the footer, else at the end.
      const after = selected ? blocks.findIndex((x) => x.id === selected) : -1;
      const footer = blocks.findIndex((x) => x.type === "footer");
      blocks.splice(after >= 0 ? after + 1 : footer >= 0 ? footer : blocks.length, 0, b);
      return { ...d, blocks };
    });
    setSelected(b.id);
  };

  const move = (id: string, by: number) =>
    edit((d) => {
      const blocks = [...d.blocks];
      const i = blocks.findIndex((b) => b.id === id);
      const j = i + by;
      if (i < 0 || j < 0 || j >= blocks.length) return d;
      [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
      return { ...d, blocks };
    });

  /** Drops a palette block, or moves a block, before or after another (or to the end). */
  const dropBlock = (drag: BlockDrag, targetId: string | null, place: DropPlace, { select = true } = {}) => {
    const item = drag.kind === "new" ? newBlock(drag.type, design.styles) : design.blocks.find((b) => b.id === drag.id);
    if (!item) return;
    const blocks = placeBlock(design.blocks, item, targetId, place);
    if (blocks.length === design.blocks.length && blocks.every((b, i) => b === design.blocks[i])) return;
    edit((d) => ({ ...d, blocks: placeBlock(d.blocks, item, targetId, place) }));
    if (select) setSelected(item.id);
  };

  const startDrag = (e: DragEvent, drag: BlockDrag) => {
    e.dataTransfer.setData(BLOCK_DRAG_TYPE, JSON.stringify(drag));
    e.dataTransfer.effectAllowed = drag.kind === "new" ? "copy" : "move";
    if (drag.kind === "move") setDragging(drag.id);
  };

  const endDrag = () => {
    setDragging(null);
    setListDrop(null);
  };

  /** Drag over a row of the block list: the top half drops before it, the bottom half after. */
  const overRow = (e: DragEvent<HTMLElement>, id: string | null) => {
    if (!isBlockDrag(e.dataTransfer)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = e.dataTransfer.effectAllowed === "copy" ? "copy" : "move";
    const box = e.currentTarget.getBoundingClientRect();
    const place: DropPlace = id && e.clientY < box.top + box.height / 2 ? "before" : "after";
    if (listDrop?.id !== id || listDrop.place !== place) setListDrop({ id, place });
  };

  const dropOnList = (e: DragEvent) => {
    const drag = readBlockDrag(e.dataTransfer);
    e.preventDefault();
    e.stopPropagation();
    // Rearranging in the list keeps the list open; a new block opens its settings.
    if (drag && listDrop) dropBlock(drag, listDrop.id, listDrop.place, { select: drag.kind === "new" });
    endDrag();
  };

  const copy = (id: string) => {
    const source = design.blocks.find((b) => b.id === id);
    if (!source) return;
    const twin = duplicateBlock(source);
    edit((d) => {
      const blocks = [...d.blocks];
      blocks.splice(blocks.findIndex((b) => b.id === id) + 1, 0, twin);
      return { ...d, blocks };
    });
    setSelected(twin.id);
  };

  const remove = (id: string) => {
    edit((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }));
    setSelected(null);
  };

  // ---- Saving and sending ---------------------------------------------------------

  const save = useCallback(async (): Promise<CampaignDetail | null> => {
    if (!details.name.trim()) {
      setNotice({ ok: false, text: "Give the campaign a name." });
      return null;
    }
    const res = await updateCampaign(campaign.id, { ...details, name: details.name.trim(), design, html });
    if (!res.ok) {
      setNotice({ ok: false, text: res.error });
      return null;
    }
    setCampaign(res.campaign);
    setDirty(false);
    return res.campaign;
  }, [campaign.id, details, design, html]);

  const saveNow = useCallback(
    () =>
      startTransition(async () => {
        if (await save()) setNotice({ ok: true, text: "Saved." });
      }),
    [save],
  );

  useEffect(() => {
    if (locked) return;
    const keys = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const typing = (e.target as HTMLElement | null)?.closest("input, textarea, select");
      if (e.key === "s") {
        e.preventDefault();
        saveNow();
      } else if (e.key === "z" && !typing) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  }, [locked, saveNow, undo, redo]);

  /** What's missing before it can go out, or null. */
  const problem = (): string | null => {
    if (!details.subject.trim()) return "Add a subject line (Settings tab).";
    if (!details.fromName.trim() || !isEmail(details.fromEmail.trim())) return "Set a From name and email (Settings tab).";
    if (details.replyTo.trim() && !isEmail(details.replyTo.trim())) return "Fix the Reply-To email (Settings tab).";
    if (!details.audienceAll && details.tagIds.length === 0) return "Choose who to send it to (Settings tab).";
    if (!design.blocks.length) return "Add something to the email first.";
    return null;
  };

  const openSend = () => {
    const issue = problem();
    if (issue) {
      setTab("settings");
      return setNotice({ ok: false, text: issue });
    }
    const reachable = details.audienceAll ? audience.all : picked.reduce((n, t) => n + t.count, 0);
    if (reachable === 0) {
      setTab("settings");
      return setNotice({ ok: false, text: "No one in this audience has an email address yet. Add contacts or pick other tags." });
    }
    setModal("send");
  };

  const openTest = () => {
    if (!details.subject.trim() || !isEmail(details.fromEmail.trim())) {
      setTab("settings");
      return setNotice({ ok: false, text: "Add a subject and From email before sending a test." });
    }
    setModal("test");
  };

  const sendTest = async (to: string[]) => {
    if (dirty && !(await save())) return { ok: false as const, error: "Your changes couldn’t be saved, so the test wasn’t sent." };
    return sendTestEmail(campaign.id, to);
  };

  const send = async (scheduledAt: string | null) => {
    if (dirty && !(await save())) return { ok: false, error: "Your changes couldn’t be saved." };
    const res = await sendCampaign(campaign.id, scheduledAt);
    if (!res.ok) return res;
    setCampaign(res.campaign);
    setNotice({ ok: true, text: scheduledAt ? "Scheduled." : "Sending now. You can leave this page." });
    router.refresh();
    return { ok: true };
  };

  const unschedule = () =>
    startTransition(async () => {
      const res = await unscheduleCampaign(campaign.id);
      if (!res.ok) return setNotice({ ok: false, text: res.error });
      setCampaign(res.campaign);
      setNotice({ ok: true, text: "Moved back to drafts." });
    });

  const duplicate = () =>
    startTransition(async () => {
      const res = await duplicateCampaign(campaign.id);
      if (!res.ok) return setNotice({ ok: false, text: res.error });
      router.push(routes.admin.emailCampaign(res.campaign.id));
    });

  const leave = (e: React.MouseEvent) => {
    if (dirty && !window.confirm("Leave without saving your changes?")) e.preventDefault();
  };

  // ---- Audience -------------------------------------------------------------------

  const tagCounts = new Map(audience.tags.map((t) => [t.id, t] as const));
  const picked = details.tagIds.map((id) => tagCounts.get(id)).filter((t) => !!t);
  const audienceLabel = details.audienceAll ? "All contacts" : picked.map((t) => t.name).join(", ") || "No one yet";
  const recipientsLabel = details.audienceAll
    ? `${audience.all.toLocaleString("en-US")} contact${audience.all === 1 ? "" : "s"}`
    : picked.length === 1
      ? `${picked[0].count.toLocaleString("en-US")} contact${picked[0].count === 1 ? "" : "s"}`
      : `up to ${picked.reduce((n, t) => n + t.count, 0).toLocaleString("en-US")} contacts`;

  const resetSender = (s: SenderSettings) => {
    setDetails((d) => ({ ...d, fromName: s.fromName, fromEmail: s.fromEmail, replyTo: s.replyTo }));
    setDirty(true);
  };

  // ---- Render ------------------------------------------------------------------------

  return (
    <div className={styles.page}>
      <header className={styles.top}>
        <Link href={routes.admin.emailCampaigns} className={styles.back} onClick={leave} aria-label="Back to campaigns">
          <Icon name="chevronLeft" size={18} strokeWidth={2.2} />
        </Link>
        <div className={styles.titleBox}>
          <input
            className={styles.name}
            aria-label="Campaign name"
            value={details.name}
            onChange={(e) => setDetail("name", e.target.value)}
            maxLength={120}
            readOnly={locked}
          />
          <span className={styles.meta}>
            <Badge tone={statusTone[campaign.status]} size="sm">
              {campaign.status}
            </Badge>
            {!locked && <span className={styles.saved}>{pending ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}</span>}
          </span>
        </div>
        <div className={styles.topActions}>
          {locked ? (
            <Button variant="glass" size="md" icon="copy" onClick={duplicate} disabled={pending}>
              Duplicate
            </Button>
          ) : (
            <>
              <span className={styles.history}>
                <button type="button" onClick={undo} disabled={!past.length} aria-label="Undo" title="Undo (⌘Z)">
                  <Icon name="refresh" size={15} strokeWidth={2} className={styles.flip} />
                </button>
                <button type="button" onClick={redo} disabled={!future.length} aria-label="Redo" title="Redo (⇧⌘Z)">
                  <Icon name="refresh" size={15} strokeWidth={2} />
                </button>
              </span>
              <Button variant="glass" size="md" icon="send" onClick={openTest} disabled={pending}>
                Send test
              </Button>
              <Button variant="outline" size="md" icon="check" onClick={saveNow} disabled={pending || !dirty}>
                Save
              </Button>
              <Button variant="primary" size="md" icon={campaign.status === "Scheduled" ? "clock" : "send"} raised onClick={openSend} disabled={pending}>
                {campaign.status === "Scheduled" ? "Reschedule" : "Send…"}
              </Button>
            </>
          )}
        </div>
      </header>

      {campaign.status === "Scheduled" && campaign.scheduledAt && (
        <p className={cx(styles.banner, styles.scheduled)}>
          <Icon name="clock" size={15} strokeWidth={2.2} />
          <span suppressHydrationWarning>
            Scheduled for <strong>{when.format(new Date(campaign.scheduledAt))}</strong> to {campaign.audience}. Changes you save go out with it.
          </span>
          <button type="button" className={styles.linkButton} onClick={unschedule} disabled={pending}>
            Move to drafts
          </button>
        </p>
      )}
      {locked && (
        <div className={cx(styles.banner, campaign.status === "Sent" ? styles.sent : styles.sending)}>
          <Icon name={campaign.status === "Sent" ? "checkCircle" : "send"} size={15} strokeWidth={2.2} />
          <span suppressHydrationWarning>
            {campaign.status === "Sent" ? (
              <>
                Sent {campaign.sentAt ? when.format(new Date(campaign.sentAt)) : ""} to {campaign.audience}: <strong>{campaign.sentCount.toLocaleString("en-US")}</strong> delivered
                {campaign.failedCount > 0 && <>, {campaign.failedCount.toLocaleString("en-US")} failed</>} of {campaign.recipients.toLocaleString("en-US")}.
              </>
            ) : (
              <>Sending to {campaign.recipients.toLocaleString("en-US")} contacts… this page updates as it goes.</>
            )}
          </span>
        </div>
      )}

      <div className={cx(styles.workspace, locked && styles.readOnly)}>
        {!locked && (
          <aside className={styles.panel} aria-label="Email settings">
            <SegmentedControl
              ariaLabel="Panel"
              options={[
                { value: "content", label: "Content" },
                { value: "style", label: "Style" },
                { value: "settings", label: "Settings" },
              ]}
              value={tab}
              onChange={setTab}
              variant="muted"
              fill
            />

            {tab === "content" && (
              <div className={styles.panelBody}>
                {block ? (
                  <section className={styles.section}>
                    <div className={styles.blockHead}>
                      <button type="button" className={styles.linkButton} onClick={() => setSelected(null)}>
                        <Icon name="chevronLeft" size={14} strokeWidth={2.2} /> All blocks
                      </button>
                      <span className={styles.blockTools}>
                        <button type="button" onClick={() => move(block.id, -1)} disabled={design.blocks[0]?.id === block.id} aria-label="Move up" title="Move up">
                          <Icon name="chevronDown" size={14} strokeWidth={2.2} className={styles.up} />
                        </button>
                        <button type="button" onClick={() => move(block.id, 1)} disabled={design.blocks.at(-1)?.id === block.id} aria-label="Move down" title="Move down">
                          <Icon name="chevronDown" size={14} strokeWidth={2.2} />
                        </button>
                        <button type="button" onClick={() => copy(block.id)} aria-label="Duplicate block" title="Duplicate">
                          <Icon name="copy" size={14} strokeWidth={2} />
                        </button>
                        <button type="button" onClick={() => remove(block.id)} aria-label="Delete block" title="Delete">
                          <Icon name="trash" size={14} strokeWidth={2} />
                        </button>
                      </span>
                    </div>
                    <h3 className={styles.blockTitle}>
                      <Icon name={blockMeta[block.type].icon} size={16} strokeWidth={2} /> {blockMeta[block.type].label}
                    </h3>
                    <BlockEditor key={block.id} block={block} accent={design.styles.accent} onChange={(patch) => patchBlock(block.id, patch)} />
                  </section>
                ) : (
                  <>
                    <section className={styles.section}>
                      <h3 className={styles.sectionTitle}>Add a block</h3>
                      <div className={styles.palette}>
                        {(Object.keys(blockMeta) as EmailBlockType[]).map((type) => (
                          <button
                            key={type}
                            type="button"
                            draggable
                            onDragStart={(e) => startDrag(e, { kind: "new", type })}
                            onDragEnd={endDrag}
                            onClick={() => addBlock(type)}
                            title={`${blockMeta[type].hint}. Click to add, or drag it into the email.`}
                          >
                            <Icon name={blockMeta[type].icon} size={17} strokeWidth={2} />
                            {blockMeta[type].label}
                          </button>
                        ))}
                      </div>
                    </section>
                    <section className={styles.section}>
                      <h3 className={styles.sectionTitle}>In this email</h3>
                      {design.blocks.length === 0 ? (
                        <p
                          className={cx(styles.dropZone, listDrop && styles.dropZoneOn)}
                          onDragOver={(e) => overRow(e, null)}
                          onDragLeave={() => setListDrop(null)}
                          onDrop={dropOnList}
                        >
                          Empty. Click or drag a block above to start.
                        </p>
                      ) : (
                        <ol className={styles.outline} onDragOver={(e) => overRow(e, null)} onDrop={dropOnList} onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setListDrop(null)}>
                          {design.blocks.map((b, i) => (
                            <li
                              key={b.id}
                              draggable
                              onDragStart={(e) => startDrag(e, { kind: "move", id: b.id })}
                              onDragEnd={endDrag}
                              onDragOver={(e) => overRow(e, b.id)}
                              onDrop={dropOnList}
                              className={cx(
                                dragging === b.id && styles.dragging,
                                listDrop?.id === b.id && (listDrop.place === "before" ? styles.dropBefore : styles.dropAfter),
                                listDrop?.id === null && i === design.blocks.length - 1 && styles.dropAfter,
                              )}
                            >
                              <span className={styles.grip} aria-hidden="true">
                                ⋮⋮
                              </span>
                              <button type="button" className={styles.outlineItem} onClick={() => setSelected(b.id)}>
                                <Icon name={blockMeta[b.type].icon} size={14} strokeWidth={2} />
                                <span className={styles.outlineLabel}>{outlineLabel(b)}</span>
                              </button>
                              <span className={styles.blockTools}>
                                <button type="button" onClick={() => move(b.id, -1)} disabled={i === 0} aria-label={`Move ${blockMeta[b.type].label} up`}>
                                  <Icon name="chevronDown" size={13} strokeWidth={2.2} className={styles.up} />
                                </button>
                                <button type="button" onClick={() => move(b.id, 1)} disabled={i === design.blocks.length - 1} aria-label={`Move ${blockMeta[b.type].label} down`}>
                                  <Icon name="chevronDown" size={13} strokeWidth={2.2} />
                                </button>
                                <button type="button" onClick={() => remove(b.id)} aria-label={`Delete ${blockMeta[b.type].label}`}>
                                  <Icon name="trash" size={13} strokeWidth={2} />
                                </button>
                              </span>
                            </li>
                          ))}
                        </ol>
                      )}
                      <p className={styles.note}>Drag blocks into the email or this list to place them, and drag to rearrange. Click any part of the preview to edit it.</p>
                    </section>
                  </>
                )}
              </div>
            )}

            {tab === "style" && (
              <div className={styles.panelBody}>
                <section className={styles.section}>
                  <h3 className={styles.sectionTitle}>Colors</h3>
                  <ColorField label="Page background" value={design.styles.background} fallback="#f4f5f9" onChange={(v) => setStyle("background", v)} />
                  <ColorField label="Email background" value={design.styles.surface} fallback="#ffffff" onChange={(v) => setStyle("surface", v)} />
                  <ColorField label="Text" value={design.styles.text} fallback="#334155" onChange={(v) => setStyle("text", v)} />
                  <ColorField label="Accent (links, logo text)" value={design.styles.accent} fallback="#c83f24" onChange={(v) => setStyle("accent", v)} />
                </section>
                <section className={styles.section}>
                  <h3 className={styles.sectionTitle}>Layout</h3>
                  <Field label="Font">
                    <select value={design.styles.font} onChange={(e) => setStyle("font", e.target.value as EmailFont)}>
                      {(Object.keys(fontStacks) as EmailFont[]).map((f) => (
                        <option key={f} value={f}>
                          {fontStacks[f].label}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <label className={styles.field}>
                    <span>
                      Width <output className={styles.output}>{design.styles.width}px</output>
                    </span>
                    <input type="range" min={480} max={720} step={20} value={design.styles.width} onChange={(e) => setStyle("width", Number(e.target.value))} />
                  </label>
                  <label className={styles.field}>
                    <span>
                      Rounded corners <output className={styles.output}>{design.styles.radius}px</output>
                    </span>
                    <input type="range" min={0} max={24} value={design.styles.radius} onChange={(e) => setStyle("radius", Number(e.target.value))} />
                  </label>
                </section>
              </div>
            )}

            {tab === "settings" && (
              <div className={styles.panelBody}>
                <section className={styles.section}>
                  <h3 className={styles.sectionTitle}>Inbox</h3>
                  <Field label="Subject line" hint="Personalize with {first_name}.">
                    <input value={details.subject} onChange={(e) => setDetail("subject", e.target.value)} maxLength={200} placeholder="What’s it about?" />
                  </Field>
                  <Field label="Preview text (optional)" hint="Shown after the subject in most inboxes.">
                    <input value={details.preheader} onChange={(e) => setDetail("preheader", e.target.value)} maxLength={200} placeholder="A one-line teaser" />
                  </Field>
                </section>
                <section className={styles.section}>
                  <div className={styles.sectionRow}>
                    <h3 className={styles.sectionTitle}>From</h3>
                    {(details.fromName !== sender.fromName || details.fromEmail !== sender.fromEmail || details.replyTo !== sender.replyTo) && (
                      <button type="button" className={styles.linkButton} onClick={() => resetSender(sender)}>
                        Use defaults
                      </button>
                    )}
                  </div>
                  <Field label="From name">
                    <input value={details.fromName} onChange={(e) => setDetail("fromName", e.target.value)} maxLength={80} />
                  </Field>
                  <Field label="From email" hint="Must be on a domain your email provider can send for.">
                    <input type="email" value={details.fromEmail} onChange={(e) => setDetail("fromEmail", e.target.value)} maxLength={254} />
                  </Field>
                  <Field label="Reply-To (optional)">
                    <input type="email" value={details.replyTo} onChange={(e) => setDetail("replyTo", e.target.value)} maxLength={254} placeholder="Defaults to the From email" />
                  </Field>
                </section>
                <section className={styles.section}>
                  <h3 className={styles.sectionTitle}>To</h3>
                  <label className={styles.check}>
                    <input type="radio" name="audience" checked={details.audienceAll} onChange={() => setDetail("audienceAll", true)} />
                    <span>All contacts</span>
                    <small>{audience.all.toLocaleString("en-US")}</small>
                  </label>
                  <label className={styles.check}>
                    <input type="radio" name="audience" checked={!details.audienceAll} onChange={() => setDetail("audienceAll", false)} />
                    <span>Contacts with any of these tags</span>
                  </label>
                  {!details.audienceAll && (
                    <div className={styles.tags}>
                      {audience.tags.length === 0 && <p className={styles.note}>No tags yet. Tag contacts on the Contacts or Tags page.</p>}
                      {audience.tags.map((t) => (
                        <label key={t.id} className={styles.check}>
                          <input
                            type="checkbox"
                            checked={details.tagIds.includes(t.id)}
                            onChange={(e) => setDetail("tagIds", e.target.checked ? [...details.tagIds, t.id] : details.tagIds.filter((x) => x !== t.id))}
                          />
                          <span>{t.name}</span>
                          <small>{t.count.toLocaleString("en-US")}</small>
                        </label>
                      ))}
                    </div>
                  )}
                  <p className={styles.note}>
                    Contacts without an email, and the {audience.unsubscribed.toLocaleString("en-US")} who unsubscribed, are skipped.
                  </p>
                </section>
                <section className={styles.section}>
                  <h3 className={styles.sectionTitle}>Personal details</h3>
                  <p className={styles.note}>Type these anywhere in the subject or email; each person sees their own.</p>
                  <ul className={styles.tagsHelp}>
                    {mergeTags.map((m) => (
                      <li key={m.tag}>
                        <code>{m.tag}</code> {m.label}
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}
          </aside>
        )}

        <section className={styles.stage} aria-label="Preview">
          <div className={styles.stageBar}>
            <div className={styles.inbox}>
              <strong>{details.fromName || "From name"}</strong>
              <span className={styles.inboxSubject}>{previewText(details.subject) || "No subject yet"}</span>
              {details.preheader && <span className={styles.inboxPre}>{previewText(details.preheader)}</span>}
            </div>
            <SegmentedControl
              ariaLabel="Preview size"
              options={[
                { value: "desktop", label: "Desktop" },
                { value: "mobile", label: "Mobile" },
              ]}
              value={device}
              onChange={setDevice}
              variant="muted"
              size="sm"
            />
          </div>
          <div className={styles.frame}>
            <EmailPreview
              html={locked ? campaign.html || html : html}
              selected={locked ? null : selected}
              onSelect={locked ? undefined : (id) => (setTab("content"), setSelected(id))}
              onDrop={locked ? undefined : (drag, target, place) => (setTab("content"), dropBlock(drag, target, place))}
              width={device === "mobile" ? 390 : "100%"}
              title="Email preview"
            />
          </div>
        </section>
      </div>

      {modal === "test" && <TestEmailModal open onClose={() => setModal(null)} onSend={sendTest} />}
      {modal === "send" && (
        <SendCampaignModal
          open
          onClose={() => setModal(null)}
          summary={{ from: `${details.fromName} <${details.fromEmail}>`, subject: details.subject, audience: audienceLabel, recipients: recipientsLabel }}
          onSend={send}
        />
      )}
      {notice && (
        <p className={cx(styles.toast, !notice.ok && styles.toastError)} role={notice.ok ? "status" : "alert"}>
          <Icon name={notice.ok ? "checkCircle" : "alert"} size={15} strokeWidth={2.2} /> {notice.text}
        </p>
      )}
    </div>
  );
}

function outlineLabel(b: EmailBlock): string {
  const clip = (s: string) => (s.length > 38 ? `${s.slice(0, 38)}…` : s);
  const plain = (s: string) => s.replace(/\*\*|\*|\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ").trim();
  switch (b.type) {
    case "heading":
    case "text":
      return clip(plain(b.text)) || blockMeta[b.type].label;
    case "button":
      return `Button · ${clip(b.label)}`;
    case "image":
      return b.alt ? `Image · ${clip(b.alt)}` : "Image";
    case "spacer":
      return `Space · ${b.height}px`;
    default:
      return blockMeta[b.type].label;
  }
}
