import { X_MAX_TEXT } from "../types";

/**
 * What each platform accepts, checked in the composer before posting. The CRM
 * Server checks the same rules again (app/modules/social_media/domain/entities.py).
 */
export function platformProblems(platforms: readonly string[], caption: string, media: { kind: "Image" | "Video"; contentType: string } | null): string[] {
  const problems: string[] = [];
  const isImage = media?.kind === "Image";
  if (platforms.includes("Instagram")) {
    if (!media) problems.push("Instagram needs an image or a video.");
    else if (isImage && media.contentType !== "image/jpeg") problems.push("Instagram only accepts JPG images.");
  }
  if (platforms.includes("TikTok")) {
    if (!media) problems.push("TikTok needs a video or an image.");
    else if (isImage && !["image/jpeg", "image/webp"].includes(media.contentType)) problems.push("TikTok only accepts JPG or WebP photos.");
  }
  if (platforms.includes("X") && caption.length > X_MAX_TEXT) problems.push(`X posts can be at most ${X_MAX_TEXT} characters (this one has ${caption.length}).`);
  return problems;
}
