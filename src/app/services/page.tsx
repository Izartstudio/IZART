import { getSiteCopy } from "@/sanity/site-copy";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { TunnelHero } from "@/components/site/tunnel-hero";
import { HomeServices } from "@/components/home/services/home-services.client";
import { Showcase } from "@/components/home/showcase";
import { WhyUs } from "@/components/industries/why-us";
import { OutcomeSection } from "@/components/services/outcome-section";
import { ProcessFaq } from "@/components/services/process-faq.client";
import { ContactForm } from "@/components/home/contact-form.client";
import { SiteFooter } from "@/components/site/site-footer";
import { heroImages } from "@/content/hero-images";
import { getHomeServices } from "@/sanity/home-services";
import { getHomepageProjects, getServicesProjects } from "@/sanity/projects";

const title = "Brand & Digital Services | Izart Studio";
const description = "Brand and digital, built to perform. Explore Izart Studio's branding, digital ecosystem, brand growth, campaign planning, and spatial design services.";
export const metadata: Metadata = pageMetadata("/services", { title: title, description: description });

export default async function ServicesPage() {
  const [homepageProjects, services, projects, copy] = await Promise.all([
    getHomepageProjects(), getHomeServices(), getServicesProjects(), getSiteCopy(),
  ]);
  const artwork = [...new Set([
    ...homepageProjects.slice(0, 6).map(project => project.homepageImage.url),
    ...heroImages,
  ])];
  return <><main id="main">
    <TunnelHero mobileVerticalGallery id="services-hero-title" showAction={false} content={{
      title: "WE DESIGN BRANDS AND THE WORLDS THEY LIVE IN.",
      description: copy.services.heroDescription,
      buttonLabel: copy.services.heroAction,
      buttonHref: "#our-services",
      leftImages: artwork.filter((_, index) => index % 2 === 0),
      rightImages: artwork.filter((_, index) => index % 2 === 1),
    }} />
    <div id="our-services"><HomeServices content={services} /></div>
    <OutcomeSection content={{
      summary: "Sometimes the brief is the brand itself. Sometimes it’s what the brand does next.",
      benefit: "If you’re building a brand from scratch, we can shape its positioning, name and identity, then carry that thinking into packaging, web and launch. If your brand is already established, we start with what people recognise about it and build from there. The brief could be a new store, a digital flagship or a campaign for your next release.",
      takeawayHeading: "An ongoing creative partner",
      why: "We also work alongside in-house teams over time. That might mean art directing the next campaign, extending a packaging range or developing an original series together.",
    }} />
    <Showcase variant="industries" projects={projects} />
    <WhyUs />
    <ProcessFaq />
    <ContactForm />
  </main><SiteFooter /></>;
}
