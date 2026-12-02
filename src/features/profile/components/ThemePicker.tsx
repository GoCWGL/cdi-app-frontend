"use client";

import { useState } from "react";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

type Theme = "light" | "dark" | "system";

const options = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
] as const;

/** Appearance toggle. TODO(theme): apply via the theme provider once dark tokens exist. */
export function ThemePicker() {
  const [theme, setTheme] = useState<Theme>("light");
  return <SegmentedControl ariaLabel="Theme" options={options} value={theme} onChange={setTheme} variant="muted" size="lg" fill />;
}
