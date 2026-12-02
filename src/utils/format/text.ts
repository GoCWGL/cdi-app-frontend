/** "Dr. Dana Reyes" => "DR", "Maya Chen" => "MC". */
export function initials(name: string): string {
  return name
    .replace(/^(Dr|Mr|Mrs|Ms)\.\s+/, "")
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}
