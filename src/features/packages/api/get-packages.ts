import type { PackagesData } from "../types";
import { mockPackages } from "./mock-data";

export async function getPackages(): Promise<PackagesData> {
  return mockPackages;
}
