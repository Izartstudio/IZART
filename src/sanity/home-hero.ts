import "server-only";
import { createClient } from "@sanity/client";
import { homeHeroOpeningSlots, type HomeHeroArtwork } from "@/content/home-hero-artwork";

const client = process.env.SANITY_PROJECT_ID ? createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || "production",
  apiVersion: "2026-09-17",
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
}) : null;

export async function getHomeHeroImages(): Promise<HomeHeroArtwork[]> {
  if (!client) return [];
  try {
    type ImageEntry = { url?: string; aspectRatio?: number };
    const content = await client.fetch<{ openingImages?: ImageEntry[]; images?: ImageEntry[] } | null>(
      '*[_id == "homepage-hero" && _type == "homepageHero"][0]{openingImages[]{"url": asset->url, "aspectRatio": asset->metadata.dimensions.aspectRatio}, images[]{"url": asset->url, "aspectRatio": asset->metadata.dimensions.aspectRatio}}',
      {}, { next: { revalidate: 60 } },
    );
    const opening = (content?.openingImages ?? []).filter(image => image.url).slice(0, homeHeroOpeningSlots);
    const artwork = new Map<string, HomeHeroArtwork>();
    for (const { url, aspectRatio } of [...opening, ...(content?.images ?? [])]) {
      if (url && !artwork.has(url)) artwork.set(url, { url, aspectRatio: aspectRatio || undefined });
    }
    return [...artwork.values()];
  } catch (error) {
    console.error("Unable to load homepage hero artwork.", error);
    return [];
  }
}
