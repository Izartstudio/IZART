import "server-only";
import { createClient } from "@sanity/client";
import { cache } from "react";
import { defaultSiteCopy, siteCopyId, type SiteCopy } from "@/content/site-copy";

const client = process.env.SANITY_PROJECT_ID ? createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || "production",
  apiVersion: "2026-09-17",
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
}) : null;

export const getSiteCopy = cache(async (): Promise<SiteCopy> => {
  if (!client) return defaultSiteCopy;
  try {
    const fields = Object.keys(defaultSiteCopy).join(",");
    const saved = await client.fetch<Partial<Record<keyof SiteCopy, Record<string, unknown>>> | null>(
      `*[_id == $id && _type == "siteCopy"][0]{${fields}}`,
      { id: siteCopyId }, { next: { revalidate: 60 } },
    );
    if (!saved) return defaultSiteCopy;
    const copy = Object.entries(defaultSiteCopy).map(([group, defaults]) => [
      group,
      Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
        const value = saved[group as keyof SiteCopy]?.[key];
        return [key, typeof value === "string" && value.trim() ? value : fallback];
      })),
    ]);
    return Object.fromEntries(copy) as SiteCopy;
  } catch (error) {
    console.error("Unable to read site copy from Sanity.", error);
    return defaultSiteCopy;
  }
});
