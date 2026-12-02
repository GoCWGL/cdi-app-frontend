import type { Metadata } from "next";
import { MediaLibraryScreen } from "@/features/client-success";

export const metadata: Metadata = { title: "Media Library" };

export default function MediaLibraryPage() {
  return <MediaLibraryScreen />;
}
