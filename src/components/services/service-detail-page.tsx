import { ContactForm } from "@/components/home/contact-form.client";
import { HomeServices } from "@/components/home/services/home-services.client";
import { Showcase } from "@/components/home/showcase";
import { WhyUs } from "@/components/industries/why-us";
import { SiteFooter } from "@/components/site/site-footer";
import { getHomeServices } from "@/sanity/home-services";
import { getServiceDetailProjects } from "@/sanity/projects";
import { getServiceDetailContent } from "@/sanity/services";
import { BrandProcess } from "./brand-process.client";
import { OutcomeSection } from "./outcome-section";
import { ProcessFaq } from "./process-faq.client";
import { ServicesHero } from "./services-hero";

export async function ServiceDetailPage({ slug, title, description, subpage = false }: { slug: string; title: string; description: string; subpage?: boolean }) {
  const [content, services, projects] = await Promise.all([
    getServiceDetailContent(slug),
    subpage ? null : getHomeServices(),
    getServiceDetailProjects(subpage),
  ]);
  const heroDescription = slug === "digital-ecosystem"
    ? "Define a distinct visual and verbal system that makes your brand instantly recognizable - across every screen, surface, and touchpoint."
    : description;
  return <><main id="main">
    <ServicesHero subpage={subpage} images={content.heroImages} title={content.title || title} description={content.description || heroDescription} />
    {services ? <HomeServices content={services} /> : <BrandProcess variant="industries" steps={content.processSteps} />}
    <OutcomeSection content={content.outcome} />
    <Showcase variant="industries" projects={projects} />
    {subpage && <WhyUs />}
    <ProcessFaq entries={content.faqs} />
    <ContactForm />
  </main><SiteFooter /></>;
}
