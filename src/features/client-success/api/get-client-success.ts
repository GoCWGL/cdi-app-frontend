import type { ClientProgressData, MediaLibraryData, OnboardingData } from "../types";
import { mockClientProgress, mockMediaLibrary, mockOnboarding } from "./mock-data";

// TODO(api): replace with apiRequest calls via lib/api ("/onboarding", "/client-progress", "/media").

export async function getOnboarding(): Promise<OnboardingData> {
  return mockOnboarding;
}

export async function getClientProgress(): Promise<ClientProgressData> {
  return mockClientProgress;
}

export async function getMediaLibrary(): Promise<MediaLibraryData> {
  return mockMediaLibrary;
}
