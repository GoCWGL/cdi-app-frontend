"use client";

import { useEffect, useRef } from "react";
import { previewHtml } from "../lib/email-design";

const EMPTY = "<!DOCTYPE html><html><head></head><body></body></html>";

type Props = {
  html: string;
  /** Highlighted block; clicking a block in the email selects it. */
  selected?: string | null;
  onSelect?: (blockId: string) => void;
  width: number | "100%";
  title: string;
};

/**
 * The email exactly as it renders, with sample merge values. The document is
 * updated in place (not reloaded) so the preview keeps its scroll position
 * while you type. It never runs scripts; links don't navigate.
 */
export function EmailPreview({ html, selected, onSelect, width, title }: Props) {
  const ref = useRef<HTMLIFrameElement>(null);
  const select = useRef(onSelect);
  useEffect(() => {
    select.current = onSelect;
  }, [onSelect]);

  const paint = () => {
    const doc = ref.current?.contentDocument;
    if (!doc?.body) return;
    const next = new DOMParser().parseFromString(previewHtml(html), "text/html");
    doc.head.innerHTML = next.head.innerHTML;
    doc.head.insertAdjacentHTML(
      "beforeend",
      `<style>
        [data-block]{cursor:${select.current ? "pointer" : "default"};transition:box-shadow .12s}
        ${select.current ? "[data-block]:hover{box-shadow:inset 0 0 0 2px rgba(200,63,36,.35)}" : ""}
        [data-selected]{box-shadow:inset 0 0 0 2px #c83f24 !important}
      </style>`,
    );
    doc.body.setAttribute("style", next.body.getAttribute("style") ?? "");
    doc.body.innerHTML = next.body.innerHTML;
    mark(doc, selected ?? null);
  };

  // Repaint when the email changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(paint, [html]);

  useEffect(() => {
    const doc = ref.current?.contentDocument;
    if (doc) mark(doc, selected ?? null);
  }, [selected]);

  const onLoad = () => {
    const doc = ref.current?.contentDocument;
    if (!doc) return;
    doc.addEventListener("click", (e) => {
      const target = e.target as Element | null;
      if (target?.closest("a")) e.preventDefault();
      const block = target?.closest("[data-block]")?.getAttribute("data-block");
      if (block) select.current?.(block);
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
