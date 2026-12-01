import type { SiteCopy } from "@/content/site-copy";
import { getSiteCopy } from "@/sanity/site-copy";
import { ContactForm } from "@/components/home/contact-form.client";
import { Showcase } from "@/components/home/showcase";
import { WhyUs } from "@/components/industries/why-us";
import { SiteFooter } from "@/components/site/site-footer";
import { getServiceDetailProjects } from "@/sanity/projects";
import { getServiceDetailContent } from "@/sanity/services";
import { BrandProcess } from "./brand-process.client";
import { OutcomeSection } from "./outcome-section";
import { ProcessFaq } from "./process-faq.client";
import { ServicesHero } from "./services-hero";
import { ServicesOfferings } from "./services-offerings";
import { serviceSubpages } from "@/content/service-subpages";

const digitalOfferings = (copy: SiteCopy["services"]) => [
  { slug: "website-design", title: copy.websiteDesignTitle, description: copy.websiteDesignDescription },
  { slug: "webflow-development", title: copy.websiteDevelopmentTitle, description: copy.websiteDevelopmentDescription },
  { slug: "app-development", title: copy.appDevelopmentTitle, description: copy.appDevelopmentDescription },
].flatMap(({ slug, title, description }) => {
  const page = serviceSubpages.find(item => item.slug === slug);
  return page ? [{ title, description, href: page.path }] : [];
});

export async function ServiceDetailPage({ slug, title, description, subpage = false }: { slug: string; title: string; description: string; subpage?: boolean }) {
  const isBranding = slug === "brand-identity";
  const useOfferingsList = !subpage && !isBranding;
  const childPages = useOfferingsList && slug !== "digital-ecosystem"
    ? serviceSubpages.filter(page => page.path.startsWith(`/services/${slug}/`))
    : [];
  const [content, copy, projects, childOfferings] = await Promise.all([
    getServiceDetailContent(slug),
    getSiteCopy(),
    getServiceDetailProjects(subpage),
    Promise.all(childPages.map(async page => ({
      href: page.path,
      title: page.title,
      description: (await getServiceDetailContent(page.slug)).description,
    }))),
  ]);
  const heroDescription = slug === "digital-ecosystem"
    ? "Define a distinct visual and verbal system that makes your brand instantly recognizable - across every screen, surface, and touchpoint."
    : description;
  return <><main id="main">
    <ServicesHero subpage={subpage} images={content.heroImages} title={content.title || title} description={content.description || heroDescription} />
    {useOfferingsList
      ? <ServicesOfferings heading={copy.services.offeringsHeading} introduction={copy.services.offeringsIntroduction} offerings={slug === "digital-ecosystem" ? digitalOfferings(copy.services) : childOfferings} />
      : <BrandProcess variant="industries" heading={isBranding ? copy.services.processHeading : undefined} steps={content.processSteps} />}
    <OutcomeSection content={content.outcome} showStats={!subpage && !isBranding} />
    <Showcase variant="industries" projects={projects} />
    {(isBranding || subpage) && <WhyUs />}
    <ProcessFaq entries={content.faqs} />
    {!isBranding && <ContactForm />}
  </main><SiteFooter /></>;
}
