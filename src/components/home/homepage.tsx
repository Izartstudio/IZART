import { isServicesHref } from "@/content/home-services";
import { getSiteCopy } from "@/sanity/site-copy";
import type { HomeHeroArtwork } from "@/content/home-hero-artwork";
import { heroImages as fallbackArtwork } from "@/content/hero-images";
import type { HomepageProject } from "@/sanity/projects";
import { AboutStats } from "./about-stats.client";
import { ContactForm } from "./contact-form.client";
import { BrandHero } from "@/components/site/brand-hero";
import type { HomeServicesContent } from "@/content/home-services";
import { HomeServices } from "./services/home-services.client";
import { HomeScrollRestoration } from "./home-scroll-restoration.client";
import { Showcase } from "./showcase";
import { SiteFooter } from "@/components/site/site-footer";

const mobileServiceArtwork = {
  "brand-identity": "/assets/home/services/mobile/image1.png",
  "spatial-design": "/assets/home/services/mobile/image2.png",
  "digital-ecosystem": "/assets/home/services/mobile/image3.png",
  "content-ips": "/assets/home/services/mobile/image4.png",
  "brand-launch": "/assets/home/services/mobile/image5.png",
};

export async function Homepage({ projects, services, heroImages }: { projects: HomepageProject[]; services: HomeServicesContent; heroImages: HomeHeroArtwork[] }) {
  const { home: copy } = await getSiteCopy();
  const serviceCopy: Record<string, { title: string; description: string }> = {
    "brand-identity": { title: copy.brandIdentityTitle, description: copy.brandIdentityDescription },
    "spatial-design": { title: copy.spatialDesignTitle, description: copy.spatialDesignDescription },
    "digital-ecosystem": { title: copy.digitalEcosystemTitle, description: copy.digitalEcosystemDescription },
    "content-ips": { title: copy.contentIpsTitle, description: copy.contentIpsDescription },
    "brand-launch": { title: copy.brandLaunchTitle, description: copy.brandLaunchDescription },
  };
  const heroDestination = copy.heroActionDestination;
  const heroHref = heroDestination === "#Get-Quote" || isServicesHref(heroDestination) ? heroDestination : "#Get-Quote";
  return <><main id="main" className="home">
    <HomeScrollRestoration />
    <BrandHero
      showAction
      content={{ title: copy.heroTitle, mobileTitle: copy.heroMobileTitle, description: copy.heroDescription, buttonLabel: copy.heroAction, mobileButtonLabel: copy.heroMobileAction, buttonHref: heroHref }}
      artwork={heroImages.length ? heroImages : [...projects.slice(0, 6).map(project => project.homepageImage.url), ...fallbackArtwork].map(url => ({ url }))}
      scrollTarget={projects.length ? "#selected-work" : "#home-services"}
    />
    <Showcase projects={projects} introduction={copy.showcaseIntroduction} />
    <div className="home-services-and-stats">
      <AboutStats />
      <div id="home-services"><HomeServices mobileArtwork={mobileServiceArtwork} content={{
        ...services,
        introduction: copy.aboutIntroduction,
        services: services.services.map(service => ({ ...service, ...serviceCopy[service.id] })),
      }} /></div>
    </div>
    <ContactForm />
  </main><SiteFooter /></>;
}
