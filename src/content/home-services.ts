export type ServicesImage = { src: string; alt?: string; position?: string };
export type ServicesLink = { label: string; href: string };

export type HomeService = {
  id: string;
  title: string;
  description: string;
  href: string;
  background: ServicesImage;
  project: { label: string; href?: string; image: ServicesImage; year?: string };
};

export type HomeServicesContent = {
  heading: string;
  introduction: string;
  learnMoreLabel: string;
  industries: string[];
  industriesLink: ServicesLink;
  services: HomeService[];
};

export const homeServicesDocumentId = "home-services";

function featuredProject(slug: string, name: string, href?: string): HomeService["project"] {
  return {
    label: "View Project",
    year: "2026",
    href,
    image: { src: `/assets/home/services/projects/${slug}.png`, alt: name },
  };
}

export const defaultHomeServices: HomeServicesContent = {
  heading: "Our Services",
  introduction: "At Izart Studio, brand strategy shapes the visual identities, packaging and retail spaces we design. Our completely in-house team in New Delhi designs and develops websites and e-commerce stores, creates launch campaigns, and produces original content series.",
  learnMoreLabel: "Learn More",
  industries: ["Jewellery", "Health & Wellness", "Real Estate", "Food & Beverage"],
  industriesLink: { label: "View All Industries", href: "/industries" },
  services: [
    {
      id: "brand-identity",
      title: "Brand Identity",
      description: "Establish a unique visual and verbal identity that ensures your brand is instantly recognizable and memorable to your audience.",
      href: "/services/branding",
      background: { src: "/assets/home/services/branding.png" },
      project: featuredProject("benicio", "Benicio Homes", "/projects/benicio"),
    },
    {
      id: "spatial-design",
      title: "Spatial Design",
      description: "Bring your brand into physical spaces through immersive, memorable experiences.",
      href: "/services/spatial-design",
      background: { src: "/assets/home/services/spatial-design.png" },
      project: featuredProject("six-degrees", "Six Degrees"),
    },
    {
      id: "digital-ecosystem",
      title: "Digital Ecosystem",
      description: "Create a distinctive visual and verbal identity for your spatial design that makes it instantly recognizable and memorable to your audience.",
      href: "/services/digital-ecosystem",
      background: { src: "/assets/home/services/digital-ecosystem.png" },
      project: featuredProject("lumikai", "Lumikai"),
    },
    {
      id: "content-ips",
      title: "Content IPs",
      description: "Create a distinctive visual and verbal identity for your spatial design that makes it instantly recognizable and memorable to your audience.",
      href: "/services/brand-growth",
      background: { src: "/assets/home/services/content-ips.png" },
      project: featuredProject("kiyo", "Kiyo"),
    },
    {
      id: "brand-launch",
      title: "Brand Launch & Campaigns",
      description: "Create a distinctive visual and verbal identity for your spatial design that makes it instantly recognizable and memorable to your audience.",
      href: "/services/brand-launch",
      background: { src: "/assets/home/services/brandlaunch.png" },
      project: featuredProject("taj", "Taj"),
    },
  ],
};

export function isServicesHref(href: unknown): href is string {
  return typeof href === "string" && /^\/(?![\/\\])|^https:\/\/\S+$/i.test(href) && !/[\s\\]/.test(href);
}
