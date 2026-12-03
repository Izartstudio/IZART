import "server-only";
import { createClient } from "@sanity/client";
import { cache } from "react";
import { defaultIndustryDirectory, getDirectoryArtwork, industryDirectoryId, type IndustryDirectoryContent } from "@/content/industry-directory";

const client = process.env.SANITY_PROJECT_ID ? createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || "production",
  apiVersion: "2026-09-17",
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
}) : null;

export const getIndustryDirectory = cache(async (): Promise<IndustryDirectoryContent> => {
  if (!client) return defaultIndustryDirectory;
  try {
    const content = await client.fetch<IndustryDirectoryContent | null>(
      '*[_id == $id && _type == "industryDirectory"][0]{heading,intro,groups[]{title,slug,"specialties":coalesce(specialties[]{title,slug},[]),caption,description,"artwork":image{"url":asset->url,alt,"width":asset->metadata.dimensions.width,"height":asset->metadata.dimensions.height}}}',
      { id: industryDirectoryId }, { next: { revalidate: 60 } },
    );
    return content?.groups?.length ? {
      ...content,
      groups: defaultIndustryDirectory.groups.map(group => {
        const saved = content.groups.find(item => item.slug === group.slug);
        return {
          ...group,
          caption: saved?.caption || group.caption,
          description: saved?.description || group.description,
          artwork: saved?.artwork?.url ? saved.artwork : group.artwork || getDirectoryArtwork(group.slug),
        };
      }),
    } : defaultIndustryDirectory;
  } catch (error) {
    console.error("Unable to load the Industries directory.", error);
    return defaultIndustryDirectory;
  }
});
