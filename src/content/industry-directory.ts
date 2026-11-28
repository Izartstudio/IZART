export const industrySlug = (title: string) => title.toLowerCase().replace(/ & /g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const industryDirectory = [
  { title: "Beauty & Personal Care", specialties: ["Skincare & Cosmetics", "Body & Bath Care", "Fragrances & Perfumes", "Oral Care", "Hair Care"] },
  { title: "Food & Beverage", specialties: ["Packaged Food & Snacks", "Beverages & Mixers", "Alcohol & Spirits", "Coffee & Tea", "Bakery & Confectionery"] },
  { title: "Fashion & Lifestyle", specialties: ["Fashion & Apparel", "Jewellery & Watches", "Footwear & Accessories", "Pet Products", "Toys & Games"] },
  { title: "Property & Living", specialties: ["Real Estate", "Interiors & Furniture", "Home & Living"] },
  { title: "Technology & Education", specialties: ["Technology & SaaS", "Education & Learning", "Consumer Electronics"] },
  { title: "Health & Wellness", specialties: ["Healthcare", "Fitness & Movement", "Nutrition & Wellness"] },
  { title: "Hospitality & Experiences", specialties: ["Hotels & Resorts", "Restaurants & Cafés", "Events & Experiences"] },
  { title: "Business & Institutions", specialties: ["Professional Services", "Corporate Brands", "Nonprofits & Institutions"] },
].map(({ title, specialties }) => ({
  title,
  slug: industrySlug(title.normalize("NFD").replace(/[\u0300-\u036f]/g, "")),
  specialties: specialties.map(title => ({ title, slug: industrySlug(title.normalize("NFD").replace(/[\u0300-\u036f]/g, "")) })),
}));

export type IndustryArtwork = { url: string; alt: string; width: number; height: number };
export type IndustryGroup = (typeof industryDirectory)[number] & {
  artwork?: IndustryArtwork;
  caption?: string;
  description?: string;
};
export type IndustryDirectoryContent = {
  heading: string;
  intro: string;
  groups: IndustryGroup[];
};

export const industryDirectoryId = "industry-directory";
export const defaultIndustryDirectory: IndustryDirectoryContent = {
  heading: "Industries",
  intro: "Branding is crucial in every industry, building a strong identity that connects with audiences. We focus on strategic branding and digital design to boost visibility and foster authentic connections, helping businesses thrive.",
  groups: industryDirectory.map((group, index) => index === 0 ? {
    ...group,
    artwork: { url: "/assets/industries/beauty-personal-care.webp", alt: "Skincare packaging with green technical outlines", width: 490, height: 390 },
    caption: group.title,
    description: "Beauty & Personal Care branding and packaging that conveys effectiveness instantly and stands out on busy shelves.",
  } : group),
};
