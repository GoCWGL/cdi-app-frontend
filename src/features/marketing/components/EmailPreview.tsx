"use client";

import { useEffect, useRef } from "react";
import { BLOCK_DRAG_TYPE, isBlockDrag, previewHtml, readBlockDrag, type BlockDrag, type DropPlace } from "../lib/email-design";

const EMPTY = "<!DOCTYPE html><html><head></head><body></body></html>";

type Props = {
  html: string;
  /** Highlighted block; clicking a block in the email selects it. */
  selected?: string | null;
  onSelect?: (blockId: string) => void;
  /** Turns on dragging blocks within the email, and dropping palette blocks into it. */
  onDrop?: (drag: BlockDrag, targetId: string | null, place: DropPlace) => void;
  width: number | "100%";
  title: string;
};

/**
 * The email exactly as it renders, with sample merge values. The document is
 * updated in place (not reloaded) so the preview keeps its scroll position
 * while you type. It never runs scripts; links don't navigate. Event handlers
 * are attached from this page, which the same-origin sandbox allows.
 */
export function EmailPreview({ html, selected, onSelect, onDrop, width, title }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const handlers = useRef({ onSelect, onDrop });
  useEffect(() => {
    handlers.current = { onSelect, onDrop };
  }, [onSelect, onDrop]);
  const editable = !!onDrop;

  const paint = () => {
    const doc = ref.current?.contentDocument;
    if (!doc?.body) return;
    const next = new DOMParser().parseFromString(previewHtml(html), "text/html");
    doc.head.innerHTML = next.head.innerHTML;
    doc.head.insertAdjacentHTML(
      "beforeend",
      `<style>
        [data-block]{transition:box-shadow .12s,opacity .12s}
        ${
          editable
            ? `[data-block]{cursor:grab}
               [data-block]:hover{box-shadow:inset 0 0 0 2px rgba(200,63,36,.35)}
               [data-block] img,[data-block] a{-webkit-user-drag:none;user-drag:none}
               [data-dragging]{opacity:.35}
               [data-drop=before]{box-shadow:inset 0 4px 0 0 #c83f24 !important}
               [data-drop=after]{box-shadow:inset 0 -4px 0 0 #c83f24 !important}
               body[data-drop-end] table table{box-shadow:0 4px 0 0 #c83f24}`
            : ""
        }
        [data-selected]{box-shadow:inset 0 0 0 2px #c83f24}
      </style>`,
    );
    doc.body.setAttribute("style", next.body.getAttribute("style") ?? "");
    doc.body.innerHTML = next.body.innerHTML;
    if (editable) {
      doc.querySelectorAll("[data-block]").forEach((el) => el.setAttribute("draggable", "true"));
      doc.querySelectorAll("img, a").forEach((el) => el.setAttribute("draggable", "false"));
    }
    mark(doc, selected ?? null);
  };

  // Repaint when the email changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(paint, [html, editable]);

  useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (doc) mark(doc, selected ?? null);
  }, [selected]);

  const onLoad = () => {
    const doc = ref.current?.contentDocument;
    if (!doc) return;
    const blockOf = (target: EventTarget | null) => (target instanceof doc.defaultView!.Element ? target.closest("[data-block]") : null);
    const clearDrop = () => {
      doc.querySelectorAll("[data-drop]").forEach((el) => el.removeAttribute("data-drop"));
      doc.body.removeAttribute("data-drop-end");
    };
    // Where a drop at this point lands: before or after the block under the pointer.
    const dropAt = (e: DragEvent): { target: Element | null; place: DropPlace } => {
      const target = blockOf(e.target);
      if (!target) return { target: null, place: "after" };
      const box = target.getBoundingClientRect();
      return { target, place: e.clientY < box.top + box.height / 2 ? "before" : "after" };
    };

    doc.addEventListener("click", (e) => {
      if ((e.target as Element | null)?.closest?.("a")) e.preventDefault();
      const block = blockOf(e.target)?.getAttribute("data-block");
      if (block) handlers.current.onSelect?.(block);
    });

    doc.addEventListener("dragstart", (e) => {
      const block = blockOf(e.target);
      if (!handlers.current.onDrop || !block || !e.dataTransfer) return e.preventDefault();
      const drag: BlockDrag = { kind: "move", id: block.getAttribute("data-block")! };
      e.dataTransfer.setData(BLOCK_DRAG_TYPE, JSON.stringify(drag));
      e.dataTransfer.effectAllowed = "move";
      block.setAttribute("data-dragging", "");
    });

    doc.addEventListener("dragover", (e) => {
      if (!handlers.current.onDrop || !isBlockDrag(e.dataTransfer)) return;
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = e.dataTransfer.effectAllowed === "move" ? "move" : "copy";
      const { target, place } = dropAt(e);
      clearDrop();
      if (target && !target.hasAttribute("data-dragging")) target.setAttribute("data-drop", place);
      else if (!target) doc.body.setAttribute("data-drop-end", "");
    });

    doc.addEventListener("dragleave", (e) => {
      if (!e.relatedTarget) clearDrop();
    });

    doc.addEventListener("drop", (e) => {
      const drag = readBlockDrag(e.dataTransfer);
      const { target, place } = dropAt(e);
      clearDrop();
      if (!drag || !handlers.current.onDrop) return;
      e.preventDefault();
      handlers.current.onDrop(drag, target?.getAttribute("data-block") ?? null, place);
    });

    doc.addEventListener("dragend", () => {
      clearDrop();
      doc.querySelectorAll("[data-dragging]").forEach((el) => el.removeAttribute("data-dragging"));
    });

    paint();
  };

  return (
    <iframe
      ref={ref}
      title={title}
      srcDoc={EMPTY}
      sandbox="allow-same-origin"
      onLoad={onLoad}
      style={{ width: width === "100%" ? "100%" : `${width}px`, maxWidth: "100%", height: "100%", border: 0, display: "block", margin: "0 auto" }}
    />
  );
}

function mark(doc: Document, blockId: string | null) {
  doc.querySelectorAll("[data-selected]").forEach((el) => el.removeAttribute("data-selected"));
  if (!blockId) return;
  const el = doc.querySelector(`[data-block="${CSS.escape(blockId)}"]`);
  el?.setAttribute("data-selected", "");
  el?.scrollIntoView({ block: "nearest", behavior: "smooth" });
}
