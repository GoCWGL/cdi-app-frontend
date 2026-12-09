// The email designer's model: blocks, starting templates, and the HTML that is
// previewed and sent. Pure (no React), so the preview is exactly what goes out.
// Email clients ignore <style> and modern CSS, so the HTML is table-based with
// inline styles only.

import type { Align, EmailBlock, EmailBlockType, EmailDesign, EmailFont, EmailStyles } from "../types";

export const UNSUBSCRIBE_TAG = "{unsubscribe_url}";

export const mergeTags = [
  { tag: "{first_name}", label: "First name", sample: "Alex" },
  { tag: "{name}", label: "Full name", sample: "Alex Morgan" },
  { tag: "{email}", label: "Email", sample: "alex@example.com" },
] as const;

export const fontStacks: Record<EmailFont, { label: string; stack: string }> = {
  sans: { label: "Clean sans", stack: "Helvetica, Arial, sans-serif" },
  serif: { label: "Classic serif", stack: "Georgia, 'Times New Roman', serif" },
  rounded: { label: "Friendly", stack: "'Trebuchet MS', Verdana, sans-serif" },
  mono: { label: "Typewriter", stack: "'Courier New', Courier, monospace" },
};

export const defaultStyles: EmailStyles = {
  background: "#f4f5f9",
  surface: "#ffffff",
  text: "#334155",
  accent: "#c83f24",
  font: "sans",
  width: 600,
  radius: 12,
};

const newId = () => Math.random().toString(36).slice(2, 10);

/** A new block of a type, with sensible starting content. */
export function newBlock(type: EmailBlockType, styles: EmailStyles = defaultStyles): EmailBlock {
  const id = newId();
  switch (type) {
    case "logo":
      return { id, type, src: "", alt: "Logo", href: "", width: 140, align: "center" };
    case "heading":
      return { id, type, text: "A headline that gets read", size: "large", align: "left", color: "" };
    case "text":
      return {
        id,
        type,
        text: "Hi {first_name},\n\nWrite your message here. Use **bold**, *italics* and [links](https://example.com).",
        align: "left",
        size: 16,
        color: "",
      };
    case "image":
      return { id, type, src: "", alt: "", href: "", width: 100, align: "center", caption: "" };
    case "button":
      return { id, type, label: "Learn more", href: "https://", align: "left", color: styles.accent, textColor: "#ffffff", radius: 8, full: false };
    case "divider":
      return { id, type, color: "#e2e8f0", thickness: 1 };
    case "spacer":
      return { id, type, height: 24 };
    case "footer":
      return { id, type, text: "You’re receiving this because you’re in touch with Champion Dentists & Doctors." };
  }
}

export const blockMeta: Record<EmailBlockType, { label: string; icon: import("@/assets/icons/paths").IconName; hint: string }> = {
  logo: { label: "Logo", icon: "star", hint: "Your logo at the top" },
  heading: { label: "Heading", icon: "edit", hint: "A title or section heading" },
  text: { label: "Text", icon: "file", hint: "Paragraphs with bold, italics and links" },
  image: { label: "Image", icon: "image", hint: "A picture, optionally linked" },
  button: { label: "Button", icon: "link", hint: "A call to action" },
  divider: { label: "Divider", icon: "list", hint: "A line between sections" },
  spacer: { label: "Spacer", icon: "grid", hint: "Empty space" },
  footer: { label: "Footer", icon: "mail", hint: "Small print and the unsubscribe link" },
};

// ---- Templates -------------------------------------------------------------------

type Template = { id: string; name: string; description: string; subject: string; design: () => EmailDesign };

const design = (blocks: EmailBlock[], styles: Partial<EmailStyles> = {}): EmailDesign => ({
  version: 1,
  styles: { ...defaultStyles, ...styles },
  blocks,
});

const block = <T extends EmailBlockType>(type: T, patch: Partial<Extract<EmailBlock, { type: T }>> = {}) =>
  ({ ...newBlock(type), ...patch }) as EmailBlock;

export const templates: Template[] = [
  {
    id: "blank",
    name: "Blank",
    description: "Start from an empty email",
    subject: "",
    design: () => design([block("text", { text: "Hi {first_name}," }), block("footer")]),
  },
  {
    id: "newsletter",
    name: "Newsletter",
    description: "Headline, story, image and a button",
    subject: "This month at Champion",
    design: () =>
      design([
        block("logo"),
        block("heading", { text: "This month at Champion", align: "center" }),
        block("text", {
          text: "Hi {first_name},\n\nHere’s what’s new this month: the stories, wins and tips we think you’ll want to know about.",
        }),
        block("image", { alt: "Feature image" }),
        block("heading", { text: "The big story", size: "medium" }),
        block("text", { text: "Tell the story in a few short paragraphs. Keep it skimmable — people read email on their phones." }),
        block("button", { label: "Read more" }),
        block("divider"),
        block("footer"),
      ]),
  },
  {
    id: "announcement",
    name: "Announcement",
    description: "One message, front and center",
    subject: "Big news, {first_name}",
    design: () =>
      design(
        [
          block("logo"),
          block("spacer", { height: 16 }),
          block("heading", { text: "Something new is here", align: "center" }),
          block("text", { text: "One or two sentences that say what changed and why it matters to them.", align: "center", size: 17 }),
          block("button", { label: "See what’s new", align: "center" }),
          block("spacer", { height: 16 }),
          block("footer"),
        ],
        { background: "#fff7ed" },
      ),
  },
  {
    id: "event",
    name: "Event invite",
    description: "Date, details and an RSVP button",
    subject: "You’re invited, {first_name}",
    design: () =>
      design(
        [
          block("heading", { text: "You’re invited", align: "center", size: "large" }),
          block("text", { text: "**Thursday, January 15 · 6:00 PM**\nOnline — the link comes with your RSVP.", align: "center" }),
          block("image", { alt: "Event banner" }),
          block("text", { text: "Hi {first_name},\n\nJoin us for an evening of practical ideas you can use in your practice the next morning." }),
          block("button", { label: "Save my seat", align: "center", full: true }),
          block("footer"),
        ],
        { accent: "#4f46e5", font: "rounded" },
      ),
  },
];

// ---- Rendering --------------------------------------------------------------------

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** Only colors like #fff or #ffffff reach the CSS. */
export const safeColor = (value: string | undefined, fallback: string) => (value && /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(value) ? value : fallback);

/** http(s), mailto and tel links, or a merge tag; anything else is dropped. */
export function safeUrl(value: string | undefined): string {
  const url = (value ?? "").trim();
  if (!url || url === "https://") return "";
  if (/^(https?:\/\/|mailto:|tel:)[^\s"'<>]+$/i.test(url) || url === UNSUBSCRIBE_TAG) return url;
  return "";
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? n : min));

/** **bold**, *italic*, [label](url) and line breaks, on already-escaped text. */
function inline(text: string, linkColor: string): string {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label: string, href: string) => {
      const url = safeUrl(href.replace(/&amp;/g, "&"));
      return url ? `<a href="${escapeHtml(url)}" style="color:${linkColor};text-decoration:underline;">${label}</a>` : label;
    })
    .replace(/\n/g, "<br>");
}

const headingSizes = { large: 30, medium: 22, small: 18 } as const;

function renderBlock(b: EmailBlock, s: EmailStyles, font: string): string {
  const pad = (inner: string, padding = "12px 32px") =>
    `<tr><td data-block="${escapeHtml(b.id)}" style="padding:${padding};">${inner}</td></tr>`;
  const align = (a: Align) => (["left", "center", "right"].includes(a) ? a : "left");
  const text = safeColor(s.text, defaultStyles.text);
  const accent = safeColor(s.accent, defaultStyles.accent);

  switch (b.type) {
    case "logo": {
      const src = safeUrl(b.src);
      const img = src
        ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(b.alt)}" width="${clamp(b.width, 40, 400)}" style="display:inline-block;max-width:100%;height:auto;border:0;">`
        : `<span style="font-family:${font};font-size:20px;font-weight:700;color:${accent};">${escapeHtml(b.alt || "Your logo")}</span>`;
      const href = safeUrl(b.href);
      return pad(`<div style="text-align:${align(b.align)};">${href ? `<a href="${escapeHtml(href)}">${img}</a>` : img}</div>`, "28px 32px 12px");
    }
    case "heading": {
      const size = headingSizes[b.size] ?? 30;
      return pad(
        `<h${b.size === "large" ? 1 : 2} style="margin:0;font-family:${font};font-size:${size}px;line-height:1.25;font-weight:700;color:${safeColor(b.color, "#0f172a")};text-align:${align(b.align)};">${inline(b.text, accent)}</h${b.size === "large" ? 1 : 2}>`,
      );
    }
    case "text": {
      const paragraphs = b.text.split(/\n{2,}/).filter((p) => p.trim());
      const size = clamp(b.size, 12, 24);
      return pad(
        paragraphs
          .map(
            (p, i) =>
              `<p style="margin:${i ? "14px" : "0"} 0 0;font-family:${font};font-size:${size}px;line-height:1.6;color:${safeColor(b.color, text)};text-align:${align(b.align)};">${inline(p, accent)}</p>`,
          )
          .join("") || "&nbsp;",
      );
    }
    case "image": {
      const src = safeUrl(b.src);
      const width = Math.round((clamp(b.width, 20, 100) / 100) * (clamp(s.width, 480, 720) - 64));
      const img = src
        ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(b.alt)}" width="${width}" style="display:inline-block;width:100%;max-width:${width}px;height:auto;border:0;border-radius:8px;">`
        : `<div style="display:inline-block;width:100%;max-width:${width}px;padding:48px 0;background:#f1f5f9;border:1px dashed #cbd5e1;border-radius:8px;font-family:${font};font-size:13px;color:#64748b;text-align:center;">Add an image URL</div>`;
      const href = safeUrl(b.href);
      const caption = b.caption
        ? `<p style="margin:8px 0 0;font-family:${font};font-size:13px;color:#64748b;text-align:${align(b.align)};">${inline(b.caption, accent)}</p>`
        : "";
      return pad(`<div style="text-align:${align(b.align)};">${href && src ? `<a href="${escapeHtml(href)}">${img}</a>` : img}${caption}</div>`);
    }
    case "button": {
      const bg = safeColor(b.color, accent);
      const fg = safeColor(b.textColor, "#ffffff");
      const href = safeUrl(b.href) || "#";
      const radius = clamp(b.radius, 0, 30);
      const link = `<a href="${escapeHtml(href)}" style="display:${b.full ? "block" : "inline-block"};padding:14px 28px;background:${bg};border-radius:${radius}px;font-family:${font};font-size:16px;font-weight:700;line-height:1.2;color:${fg};text-decoration:none;text-align:center;">${escapeHtml(b.label || "Button")}</a>`;
      return pad(`<div style="text-align:${align(b.align)};">${link}</div>`, "16px 32px");
    }
    case "divider":
      return pad(`<div style="height:0;border-top:${clamp(b.thickness, 1, 6)}px solid ${safeColor(b.color, "#e2e8f0")};font-size:0;line-height:0;">&nbsp;</div>`, "16px 32px");
    case "spacer":
      return pad(`<div style="height:${clamp(b.height, 4, 120)}px;font-size:0;line-height:0;">&nbsp;</div>`, "0 32px");
    case "footer":
      return footerRow(b.text, font, b.id);
  }
}

function footerRow(text: string, font: string, id?: string) {
  const attr = id ? ` data-block="${escapeHtml(id)}"` : "";
  return `<tr><td${attr} style="padding:24px 32px 28px;font-family:${font};font-size:12px;line-height:1.6;color:#64748b;text-align:center;">${text ? `${inline(text, "#64748b")}<br>` : ""}<a href="${UNSUBSCRIBE_TAG}" style="color:#64748b;text-decoration:underline;">Unsubscribe</a></td></tr>`;
}

/** The complete email document. Merge tags stay in; the CRM Server fills them per recipient. */
export function renderEmailHtml(d: EmailDesign, { subject = "", preheader = "" } = {}): string {
  const s = { ...defaultStyles, ...d.styles };
  const font = fontStacks[s.font]?.stack ?? fontStacks.sans.stack;
  const width = clamp(s.width, 480, 720);
  const rows = d.blocks.map((b) => renderBlock(b, s, font)).join("");
  // Every campaign carries an unsubscribe link, even when the design has no footer.
  const footer = d.blocks.some((b) => b.type === "footer") ? "" : footerRow("", font);
  const hidden = preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${escapeHtml(preheader)}${"&#847;&zwnj;&nbsp;".repeat(30)}</div>`
    : "";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="x-apple-disable-message-reformatting"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:${safeColor(s.background, defaultStyles.background)};">${hidden}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${safeColor(s.background, defaultStyles.background)};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:${width}px;background:${safeColor(s.surface, "#ffffff")};border-radius:${clamp(s.radius, 0, 24)}px;overflow:hidden;">
${rows}${footer}
</table></td></tr></table></body></html>`;
}

/** Fills merge tags with sample values for the preview (links go nowhere). */
export function previewHtml(html: string): string {
  let out = html.split(UNSUBSCRIBE_TAG).join("#");
  for (const m of mergeTags) out = out.split(m.tag).join(m.sample);
  return out;
}

export function previewText(text: string): string {
  let out = text;
  for (const m of mergeTags) out = out.split(m.tag).join(m.sample);
  return out;
}

/** A stored design, or a fresh one when the campaign has none yet. */
export function toDesign(value: unknown): EmailDesign {
  const d = value as Partial<EmailDesign> | null;
  if (!d || !Array.isArray(d.blocks)) return templates[0].design();
  return { version: 1, styles: { ...defaultStyles, ...(d.styles ?? {}) }, blocks: d.blocks.map((b) => ({ ...b, id: b.id || newId() })) };
}

export const duplicateBlock = (b: EmailBlock): EmailBlock => ({ ...b, id: newId() });

// ---- Drag and drop ----------------------------------------------------------------

/** The drag data type for blocks, so other drags (files, text) are ignored. */
export const BLOCK_DRAG_TYPE = "application/x-cdi-email-block";

/** A new block from the palette, or an existing block being moved. */
export type BlockDrag = { kind: "new"; type: EmailBlockType } | { kind: "move"; id: string };

export type DropPlace = "before" | "after";

export function readBlockDrag(data: DataTransfer | null): BlockDrag | null {
  try {
    const value = JSON.parse(data?.getData(BLOCK_DRAG_TYPE) || "null") as BlockDrag | null;
    if (value?.kind === "new" && typeof value.type === "string" && value.type in blockMeta) return value;
    if (value?.kind === "move" && typeof value.id === "string") return value;
  } catch {
    // Not one of ours.
  }
  return null;
}

export const isBlockDrag = (data: DataTransfer | null) => !!data?.types.includes(BLOCK_DRAG_TYPE);

/**
 * The blocks after dropping `item` before or after `targetId` (or at the end
 * when there's no target). Moving a block takes it out of its old place first.
 */
export function placeBlock(blocks: EmailBlock[], item: EmailBlock, targetId: string | null, place: DropPlace): EmailBlock[] {
  if (item.id === targetId) return blocks;
  const rest = blocks.filter((b) => b.id !== item.id);
  let at = targetId ? rest.findIndex((b) => b.id === targetId) : -1;
  at = at < 0 ? rest.length : place === "after" ? at + 1 : at;
  return [...rest.slice(0, at), item, ...rest.slice(at)];
}
