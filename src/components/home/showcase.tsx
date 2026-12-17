import { showcaseArtwork } from "@/content/showcase-artwork";
import { getSiteCopy } from "@/sanity/site-copy";
import { SiteButton } from "@/components/site/site-button";
import Link from "@/components/site/transition-link.client";
import Image from "next/image";
import type { HomepageProject } from "@/sanity/projects";
import { PointToPixel } from "./point-to-pixel";
import { ShowcaseMotion } from "./showcase-motion.client";

export async function Showcase({ projects, latestWork, introduction, variant = "home" }: { projects: HomepageProject[]; introduction?: string; variant?: "home" | "industries"; latestWork?: { heading?: string; introduction?: string } }) {
  if (!projects.length) return null;

  projects = projects.map(project => {
    const name = project.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    const aliases: Record<string, string> = { beniciohomes: "benicio", seraanobyaarza: "seraano", kynddaily: "kynd", ykbipilates: "ykbi", dogsandcats: "dogs-and-cats", dogscats: "dogs-and-cats" };
    const artwork = showcaseArtwork[project.slug] || showcaseArtwork[aliases[name] || name];
    return artwork ? { ...project, homepageImage: artwork } : project;
  });

  const { services: copy } = await getSiteCopy();
  const currentIntroduction = latestWork?.introduction || introduction || (latestWork ? copy.latestWorkIntroduction : copy.showcaseIntroduction);
  const showcaseIntroduction = /^Brand identities, digital products, and websites built to perform\s*[-–—]\s*explore Izart['’]s work\.?$/i.test(currentIntroduction.trim())
    ? "Inside selected Izart projects, from the first brief to the final design."
    : currentIntroduction;
  const intro = <header className="showcase__intro">
      <h2 id="showcase-title" className={latestWork ? "showcase__heading" : "sr-only"}>{latestWork?.heading || copy.showcaseHeading}</h2>
      <p>{showcaseIntroduction}</p>
      <SiteButton custom className="site-button showcase__all" href="/projects">{copy.showcaseAction} <span aria-hidden="true">→</span></SiteButton>
    </header>;

  return <ShowcaseMotion projectCount={projects.length} bridge={!latestWork && variant === "home" ? <PointToPixel /> : undefined} latestWork={Boolean(latestWork)} header={variant === "industries" ? intro : undefined}>
    {variant === "home" && intro}
    <ol className="showcase__list">
      {projects.map((project, index) => <li key={`${project.slug}-${index}`}>
        <Link className={`showcase-card${project.homepageHoverVideo ? " showcase-card--has-hover-video" : ""}`} href={`/projects/${project.slug}`} aria-label={latestWork ? undefined : `View ${project.name} case study`}>
          <span className="showcase-card__media" data-artwork={project.homepageImage.url}>
            <Image src={project.homepageImage.url} width={project.homepageImage.width} height={project.homepageImage.height} sizes="(max-width: 767px) 74vw, 30vw" alt={`${project.name} project artwork`} />
            {project.homepageHoverVideo ? <video muted loop playsInline preload="none" aria-hidden="true"><source src={project.homepageHoverVideo} /></video> : null}
          </span>
          {latestWork ? <span className="showcase-card__overlay">
            <strong>{project.name}</strong>
            <span className="showcase-card__summary">{project.listingDescription}<span>{project.year}</span></span>
            <span className="showcase-card__services">{project.services.slice(0, 2).map(service => <span key={service}>{service}</span>)}</span>
          </span> : <span className="showcase-card__details">
            {project.listingDescription && <span className="showcase-card__description">{project.listingDescription}</span>}
            <span className="showcase-card__tags">{project.services.map(service => <span key={service}>{service}</span>)}</span>
          </span>}
        </Link>
      </li>)}
    </ol>
  </ShowcaseMotion>;
}
