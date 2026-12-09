"use client";

import { useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { ImageLightbox } from "@/components/ui/ImageLightbox";
import styles from "./SocialPosts.module.scss";

/** Wraps a post's creative so a click opens it full size. */
export function ZoomableImage({ src, alt, children }: { src: string; alt: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className={styles.zoomable} onClick={() => setOpen(true)} aria-label="View full-size image">
        {children}
        <span className={styles.zoomHint} aria-hidden="true">
          <Icon name="eye" size={14} strokeWidth={2.2} /> View full size
        </span>
      </button>
      {open && <ImageLightbox src={src} alt={alt} onClose={() => setOpen(false)} />}
    </>
  );
}
