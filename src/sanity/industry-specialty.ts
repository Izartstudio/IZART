import "server-only";

import { getDefaultIndustryHeroBlobs } from "@/content/industry-hero";

import { createClient } from "@sanity/client";
import { cache } from "react";
import { seededIndustryFaqs, skincareContent, type IndustrySpecialtyContent } from "@/content/industry-specialty";

type HeroImage = NonNullable<IndustrySpecialtyContent["heroImages"]>[number];
type IndustrySpecialtyQuery = Omit<IndustrySpecialtyContent, "heroImages" | "outcome"> & {
  heroImages?: Array<HeroImage & { hotspot?: { x: number; y: number } }>;
  outcome?: IndustrySpecialtyContent["outcome"] | null;
};

const client = process.env.SANITY_PROJECT_ID ? createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET || "production",
  apiVersion: "2026-09-17",
  useCdn: false,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
}) : null;

export const getIndustrySpecialty = cache(async (slug: string): Promise<IndustrySpecialtyContent> => {
  const fallback: IndustrySpecialtyContent = slug === "skincare-cosmetics" ? { ...skincareContent } : {
    problem: skincareContent.problem,
    findings: {
      title: skincareContent.findings?.title,
      intro: skincareContent.findings?.intro,
    },
  };
  fallback.heroBlobs = getDefaultIndustryHeroBlobs(slug);
  if (!client) return fallback;
  try {
    const data = await client.fetch<IndustrySpecialtyQuery | null>(
      '*[_type == "industrySpecialty" && specialty == $slug][0]{heroTitle,heroIndustryLabel,heroIndex,heroDiscipline,heroServices,heroScrollLabel,heroShowFrame,heroShowGrid,heroAnimateBlobs,heroBlobs,heroDescription,"heroImages":heroImages[defined(asset._ref)]{alt,"url":asset->url,hotspot},problem,findings,outcome,whyUs,faqs}',
      { slug }, { next: { revalidate: 60 } },
    );
    if (!data) return fallback;
    return {
      ...data,
      heroTitle: data.heroTitle || fallback.heroTitle,
      heroBlobs: data.heroBlobs?.length ? data.heroBlobs.slice(0, 6).map((blob, index) => ({
        ...fallback.heroBlobs![index % fallback.heroBlobs!.length],
        ...Object.fromEntries(Object.entries(blob).filter(([, value]) => value != null)),
      })) : fallback.heroBlobs,
      heroImages: data.heroImages?.length === 7 ? data.heroImages.map(({ hotspot, ...image }) => ({
        ...image,
        position: hotspot ? `${hotspot.x * 100}% ${hotspot.y * 100}%` : undefined,
      })) : undefined,
      outcome: data.outcome ?? undefined,
      problem: { ...fallback.problem, ...data.problem },
      findings: { ...fallback.findings, ...data.findings, metrics: data.findings?.metrics?.filter(metric => Number.isFinite(metric.value) && metric.description) ?? fallback.findings?.metrics },
      faqs: data.faqs?.filter(item => item.question && item.answer && !seededIndustryFaqs.some(
        seeded => seeded.question === item.question && seeded.answer === item.answer,
      )),
    };
  } catch (error) {
    console.error("Unable to load the industry specialty page.", error);
    return fallback;
  }
});
