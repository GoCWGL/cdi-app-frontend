import type { Metadata } from "next";
import { MediaLibraryScreen } from "@/features/client-success";
import { requireSession } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Media Library" };

export default async function MediaLibraryPage() {
  await requireSession("admin");
  return <MediaLibraryScreen />;
}
