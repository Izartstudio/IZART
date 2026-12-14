import { notFound, permanentRedirect } from "next/navigation";
import { getIndustryDirectory } from "@/sanity/industry-directory";
import { ContactForm } from "@/components/home/contact-form.client";
import { SiteFooter } from "@/components/site/site-footer";
import { pageMetadata } from "@/lib/seo";
import { getIndustrySpecialty } from "@/sanity/industry-specialty";
import { getIndustrySpecialtyProjects } from "@/sanity/projects";
import { IndustryHero } from "@/components/industries/industry-hero";
import { getDefaultIndustryHeroBlobs } from "@/content/industry-hero";
import { IndustrySpecialtySections } from "@/components/industries/industry-specialty";
import { OutcomeSection } from "@/components/services/outcome-section";
import { Showcase } from "@/components/home/showcase";
import { WhyUs } from "@/components/industries/why-us";
import { ProcessFaq } from "@/components/services/process-faq.client";

type Props = { params: Promise<{ industry: string[] }> };

async function resolve(path: string[]) {
  const [first, second, ...rest] = path;
  if (rest.length) notFound();

  const { groups } = await getIndustryDirectory();
  if (second) {
    const previousGroup = groups.find(group => group.slug === first);
    if (!previousGroup?.specialties.some(item => item.slug === second)) notFound();
    permanentRedirect(`/industries/${second}`);
  }

  const group = groups.find(group => group.specialties.some(item => item.slug === first));
  const specialty = group?.specialties.find(item => item.slug === first);
  if (!group || !specialty) notFound();
  const title = specialty.title;
  const description = `Brand strategy, visual identity, and digital design for ${title.toLowerCase()} businesses.`;
  return { title, description, slug: specialty.slug };
}

export async function generateStaticParams() {
  const { groups } = await getIndustryDirectory();
  return groups.flatMap(group => group.specialties.map(specialty => ({ industry: [specialty.slug] })));
}

export async function generateMetadata({ params }: Props) {
  const { industry } = await params;
  const { title, description } = await resolve(industry);
  return pageMetadata(`/industries/${industry.join("/")}`, { title: `${title} | Izart Studio`, description });
}

export default async function IndustryPage({ params }: Props) {
  const { slug, title } = await resolve((await params).industry);
  const [content, projects] = await Promise.all([getIndustrySpecialty(slug), getIndustrySpecialtyProjects()]);
  return <><main id="main">
    <IndustryHero settings={content} industryLabel={title} description={content.heroDescription} title={content.heroTitle || title} blobs={content.heroBlobs ?? getDefaultIndustryHeroBlobs(slug)} />
    <IndustrySpecialtySections content={content} />
    <OutcomeSection content={content.outcome} showStats={false} />
    <Showcase variant="industries" projects={projects} />
    <WhyUs />
    {Boolean(content.faqs?.length) && <ProcessFaq />}
    <ContactForm />
  </main><SiteFooter /></>;
}
