import type { PackagesData } from "../types";
import { packagesContent } from "./content";

export async function getPackages(): Promise<PackagesData> {
  return packagesContent;
}
