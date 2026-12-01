import "server-only";
import { cache } from "react";
import { createClient } from "@sanity/client";
import { localProjects, retiredProjectSlugs } from "@/content/local-projects";
import { defaultPortfolioSettings, type PortfolioSettings } from "@/content/portfolio-page";
import { withProjectTheme } from "@/lib/project-theme.server";
import type { Project } from "@/content/project";
export const sanityConfigured = Boolean(process.env.SANITY_PROJECT_ID);
const client = sanityConfigured ? createClient({ projectId: process.env.SANITY_PROJECT_ID!, dataset: process.env.SANITY_DATASET || "production", apiVersion: "2026-09-17", useCdn: false, perspective: "published", token: process.env.SANITY_API_READ_TOKEN }) : null;
const image = '{"url": asset->url, "width": asset->metadata.dimensions.width, "height": asset->metadata.dimensions.height}';
const projection = `{
  "slug": slug.current, name, client, "year": coalesce(year, ""), introduction, services, industries,
  "background": coalesce(background, "#000000"), "foreground": coalesce(foreground, "#ffffff"), colorOverrides,
  "listingImage": listingImage${image}, listingDescription, listingAlt,
  "portfolioGalleryImage": select(defined(portfolioGalleryImage.asset) => portfolioGalleryImage${image.replace("{", "{alt,")}),
  "portfolioCoverImage": select(defined(portfolioCoverImage.asset) => portfolioCoverImage${image.replace("{", "{alt,")}),
  "listingPalette": coalesce(listingImage.asset->metadata.palette, media[_type == "imagePanel"][0].image.asset->metadata.palette),
  "listingOrder": coalesce(listingOrder, 999), "showInProjects": coalesce(showInProjects, true),
  "featuredOnHomepage": coalesce(featuredOnHomepage, false), featuredOnIndustries, featuredOnIndustrySpecialties, featuredOnServices, featuredOnServiceParents, featuredOnServiceChildren, featuredInLatestWork, "homepageOrder": coalesce(homepageOrder, 999),
  "homepageImage": homepageImage${image}, "latestWorkImage": latestWorkImage${image}, "homepageHoverVideo": homepageHoverVideo.asset->url,
  "latestWork": latestWork{heading, introduction, "projectSlugs": projects[]->slug.current},
  "details": coalesce(details[]{_key, title, body}, []),
  "logo": logo${image}, seoTitle, description, socialImageAlt, publishedAt, "socialImage": socialImage${image},
  "indexable": coalesce(indexable, false), "updatedAt": _updatedAt,
  "media": coalesce(media[]{_key, _type, alt, decorative, imageTitle, caption, creditText, creatorName, licenseUrl, rightsUrl, title, mode, seo,
    "image": image${image}, "mobileImage": mobileImage${image},
    "poster": poster${image}, vimeoEmbed, "url": video.asset->url, "captionsUrl": captions.asset->url}, [])
}`;
export const getPortfolioSettings = cache(async (): Promise<PortfolioSettings> => {
  if (!client) return defaultPortfolioSettings;
  const settings = await client.fetch<Partial<PortfolioSettings> | null>(`*[_type == "portfolioPage" && _id == "portfolio-page"][0]{heading, gridIntroduction, galleryLabel, gridLabel, defaultView, showArchive, archiveHeading, useCmsProjects, "orderedSlugs": projects[]->slug.current}`, {}, { next: { revalidate: 60 } });
  return { ...defaultPortfolioSettings, ...Object.fromEntries(Object.entries(settings || {}).filter(([, value]) => value != null)) };
});
export const getProject = cache(async (slug: string): Promise<Project | null> => {
  if (retiredProjectSlugs.has(slug)) return null;
  const local = localProjects.find(project => project.slug === slug);
  if (!client) return local ? withProjectTheme(local) : null;
  const [remote, settings] = await Promise.all([
    client.fetch<Project | null>(`*[_type == "project" && slug.current == $slug][0]${projection}`, { slug }, { next: { revalidate: 60 } }),
    getPortfolioSettings(),
  ]);
  const project = remote || (!settings.useCmsProjects ? local : null);
  if (!project) return null;
  return withProjectTheme({ ...project, year: project.year.trim() || local?.year || "" });
});
export async function getProjectSlugs(): Promise<string[]> {
  const [remote, settings] = await Promise.all([
    client ? client.fetch<string[]>('*[_type == "project" && defined(slug.current)].slug.current', {}, { next: { revalidate: 60 } }) : [],
    getPortfolioSettings(),
  ]);
  return [...new Set([...(settings.useCmsProjects ? [] : localProjects.map(project => project.slug)), ...remote])].filter(slug => !retiredProjectSlugs.has(slug));
}
type Placement = "portfolio" | "home" | "industries" | "industrySpecialties" | "services" | "serviceParents" | "serviceChildren" | "latestWork";
function isVisible(project: Project, placement: Placement) {
  const portfolio = project.showInProjects !== false;
  const industries = project.featuredOnIndustries ?? (portfolio && project.featuredOnHomepage === true);
  return {
    portfolio,
    home: project.featuredOnHomepage === true,
    industries,
    industrySpecialties: project.featuredOnIndustrySpecialties ?? industries,
    services: project.featuredOnServices ?? industries,
    serviceParents: project.featuredOnServiceParents ?? industries,
    serviceChildren: project.featuredOnServiceChildren ?? industries,
    latestWork: project.featuredInLatestWork ?? portfolio,
  }[placement];
}

export const getProjects = cache(async (placement: Placement = "portfolio"): Promise<(Project & { listingImage: NonNullable<Project["listingImage"]> })[]> => {
  const [remote, settings] = await Promise.all([
    client ? client.fetch<Project[]>(`*[_type == "project"]${projection}`, {}, { next: { revalidate: 60 } }) : [],
    getPortfolioSettings(),
  ]);
  const remoteSlugs = new Set(remote.map(project => project.slug));
  const projects = [...remote, ...(settings.useCmsProjects ? [] : localProjects.filter(project => !remoteSlugs.has(project.slug)))];
  const positions = new Map(settings.orderedSlugs.map((slug, index) => [slug, index]));
  const resolved = await Promise.all(projects
    .filter(project => isVisible(project, placement) && !retiredProjectSlugs.has(project.slug))
    .map(project => ({ ...project, listingImage: project.listingImage || project.media.find(panel => panel._type === "imagePanel")?.image }))
    .filter((project): project is Project & { listingImage: NonNullable<Project["listingImage"]> } => Boolean(project.listingImage))
    .map(async project => ({ ...await withProjectTheme(project), listingImage: project.listingImage })));
  return resolved.sort((a, b) => (positions.get(a.slug) ?? Infinity) - (positions.get(b.slug) ?? Infinity) || (a.listingOrder ?? 999) - (b.listingOrder ?? 999) || a.name.localeCompare(b.name));
});
export type HomepageProject = Pick<Project, "slug" | "name" | "services" | "homepageHoverVideo" | "year" | "listingDescription"> & { homepageImage: NonNullable<Project["homepageImage"]> };
const getShowcaseProjects = cache(async (placement: Exclude<Placement, "portfolio" | "latestWork">): Promise<HomepageProject[]> => {
  const projects = await getProjects(placement);
  return projects
    .sort((a, b) => (a.homepageOrder ?? a.listingOrder ?? 999) - (b.homepageOrder ?? b.listingOrder ?? 999))
    .map(project => ({ slug: project.slug, name: project.name, year: project.year, listingDescription: project.listingDescription, services: project.services, homepageImage: project.homepageImage || project.listingImage, homepageHoverVideo: project.homepageHoverVideo }));
});

export const getHomepageProjects = () => getShowcaseProjects("home");
export const getIndustriesProjects = () => getShowcaseProjects("industries");
export const getIndustrySpecialtyProjects = () => getShowcaseProjects("industrySpecialties");


export const getServicesProjects = () => getShowcaseProjects("services");
export const getServiceDetailProjects = (subpage: boolean) => getShowcaseProjects(subpage ? "serviceChildren" : "serviceParents");
export const getLatestWorkProjects = () => getProjects("latestWork");

export type MenuProject = { slug: string; name: string; industry?: string; year?: string; image: NonNullable<Project["listingImage"]> };
export const getMenuProject = cache(async (): Promise<MenuProject | null> => {
  if (!client) return { slug: "benicio", name: "Benicio Homes", industry: "Real Estate", image: { url: "/assets/projects/benicio/cover.webp", width: 1920, height: 1080 } };
  try {
    return await client.fetch<MenuProject | null>(
      `*[_type == "project" && defined(slug.current) && !(slug.current in $retired) &&
        (featuredInMenu == true || (slug.current == "benicio" && !defined(featuredInMenu)))]
        | order(coalesce(featuredInMenu, false) desc, coalesce(listingOrder,999) asc, name asc)
        {"slug":slug.current,name,year,"industry":industries[0],"image":coalesce(listingImage, media[_type=="imagePanel"][0].image)${image}}
        [defined(image.url)][0]`,
      { retired: [...retiredProjectSlugs] }, { next: { revalidate: 60 } },
    );
  } catch (error) {
    console.error("Unable to load the navigation project.", error);
    return null;
  }
});
