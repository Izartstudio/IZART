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

export function Homepage({ projects, services, heroImages }: { projects: HomepageProject[]; services: HomeServicesContent; heroImages: HomeHeroArtwork[] }) {
  return <><main id="main" className="home">
    <HomeScrollRestoration />
    <BrandHero
      artwork={heroImages.length ? heroImages : [...projects.slice(0, 6).map(project => project.homepageImage.url), ...fallbackArtwork].map(url => ({ url }))}
      scrollTarget={projects.length ? "#selected-work" : "#home-services"}
    />
    <Showcase projects={projects} />
    <div id="home-services"><HomeServices content={services} /></div>
    <AboutStats />
    <ContactForm />
  </main><SiteFooter /></>;
}
