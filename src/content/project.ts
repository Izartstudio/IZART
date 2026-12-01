import type { ProjectColorOverrides, ProjectTheme } from "@/lib/project-theme";

export const maxProjectMedia = 60;

export type ProjectImage = { url: string; width: number; height: number };
export type ImagePanel = { _key: string; _type: "imagePanel"; image: ProjectImage; mobileImage?: ProjectImage; alt: string; decorative?: boolean; imageTitle?: string; caption?: string; creditText?: string; creatorName?: string; licenseUrl?: string; rightsUrl?: string };
export type VideoPanel = { _key: string; _type: "videoPanel"; url?: string | null; vimeoEmbed?: string | null; poster: ProjectImage; title: string; mode: "controls" | "loop"; captionsUrl?: string; seo?: { enabled?: boolean; description?: string; uploadDate?: string; durationSeconds?: number } | null };
export type Project = {
  slug: string; name: string; client: string; year: string; introduction: string;
  industries?: string[];
  services: string[]; logo?: ProjectImage; background: string; foreground: string;
  listingImage?: ProjectImage; listingDescription?: string; listingColor?: string;
  theme?: ProjectTheme; colorOverrides?: ProjectColorOverrides | null;
  listingPalette?: Record<string, { background?: string }>;
  listingAlt?: string;
  latestWorkImage?: ProjectImage;
  portfolioGalleryImage?: ProjectImage & { alt?: string };
  portfolioCoverImage?: ProjectImage & { alt?: string };
  listingOrder?: number; showInProjects?: boolean;
  featuredOnHomepage?: boolean; featuredOnIndustries?: boolean; homepageOrder?: number;
  featuredOnIndustrySpecialties?: boolean; featuredOnServices?: boolean; featuredOnServiceParents?: boolean; featuredOnServiceChildren?: boolean;
  featuredInLatestWork?: boolean; featuredInMenu?: boolean;
  homepageImage?: ProjectImage; homepageHoverVideo?: string;
  latestWork?: { heading?: string; introduction?: string; projectSlugs?: string[] };
  media: (ImagePanel | VideoPanel)[];
  details?: { _key: string; title: string; body: string }[];
  seoTitle: string; description: string; socialImage?: ProjectImage;
  socialImageAlt?: string; publishedAt?: string;
  indexable: boolean; updatedAt?: string;
};
