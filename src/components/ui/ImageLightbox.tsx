"use client";

import { useEffect, useRef, type SyntheticEvent } from "react";
import { Icon } from "./Icon";
import styles from "./ImageLightbox.module.scss";

type ImageLightboxProps = {
  src: string;
  alt: string;
  onClose: () => void;
};

/**
 * Full-screen view of one image on the native <dialog>, so it stacks above an
 * open Modal. Closes on Escape, the close button, or a click anywhere.
 */
export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  // React bubbles these through the component tree, so a lightbox opened from a
  // Modal would also close that Modal without this.
  const stop = (e: SyntheticEvent) => e.stopPropagation();

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-label={alt || "Image"}
      onCancel={(e) => (stop(e), e.preventDefault(), onClose())}
      onClose={stop}
      onClick={(e) => (stop(e), onClose())}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- data: URL creative */}
      <img className={styles.image} src={src} alt={alt} />
      <button type="button" className={styles.close} onClick={onClose} aria-label="Close full-size image" autoFocus>
        <Icon name="close" size={18} strokeWidth={2} />
      </button>
    </dialog>
  );
}
