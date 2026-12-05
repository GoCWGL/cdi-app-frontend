/** Semantic color tones; see styles/utilities/_tones.scss. */
export type Tone =
  | "primary"
  | "info"
  | "violet"
  | "success"
  | "warning"
  | "teal"
  | "danger"
  | "neutral"
  | "orange"
  | "indigo"
  | "pink"
  | "green"
  | "amber"
  | "sky"
  | "ocean";

export const toneClass = (tone: Tone) => `tone-${tone}`;

/** Rotating avatar palette for lists of people. */
export const avatarTones: readonly Tone[] = ["indigo", "pink", "green", "amber", "sky"];
export const avatarTone = (index: number): Tone => avatarTones[index % avatarTones.length];

/** The same avatar tone for the same person every time, wherever their name appears. */
export const avatarToneFor = (name: string): Tone => {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return avatarTones[hash % avatarTones.length];
};
