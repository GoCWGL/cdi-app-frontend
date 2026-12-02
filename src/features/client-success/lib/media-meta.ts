import type { IconName } from "@/assets/icons/paths";
import type { Tone } from "@/components/ui/tone";
import type { MediaKind } from "../types";

/** Shared by the admin Media Library and the client portal's Marketing page. */
export const mediaKindMeta: Record<MediaKind, { icon: IconName; tone: Tone; color: string }> = {
  Video: { icon: "video", tone: "violet", color: "var(--tone-violet-solid)" },
  Image: { icon: "image", tone: "sky", color: "var(--tone-sky-solid)" },
  Document: { icon: "file", tone: "primary", color: "var(--color-primary)" },
  Audio: { icon: "play", tone: "teal", color: "var(--tone-teal-solid)" },
};
