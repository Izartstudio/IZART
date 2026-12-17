"use client";

import Image from "next/image";
import { isSanityPortfolioImage, portfolioImageLoader } from "../portfolio-image";
import Link from "@/components/site/transition-link.client";
import type { RefObject, ReactNode, CSSProperties } from "react";
import type { ListingProject, ProjectsView } from "../project-types";
import { ProjectPagination } from "./project-pagination";
import type { PortfolioSettings } from "@/content/portfolio-page";
import { DESKTOP_CARD_STEP, MOBILE_CARD_STEP } from "./constants";
import { ViewToggle } from "./view-toggle";

export function ProjectsGallery({ filters, settings, projects, active, view, setView, hostRef, galleryRef, canvasRef, goTo }: {
  filters?: ReactNode; settings: PortfolioSettings; projects: ListingProject[]; active: number; view: ProjectsView; setView: (view: ProjectsView) => void;
  hostRef: RefObject<HTMLElement | null>; galleryRef: RefObject<HTMLDivElement | null>; canvasRef: RefObject<HTMLCanvasElement | null>;
  goTo: (index: number) => void;
}) {
  const project = projects[active];
  const intervals = Math.max(0, projects.length - 1);
  const travel = {
    "--projects-desktop-travel": intervals * DESKTOP_CARD_STEP,
    "--projects-mobile-travel": intervals * MOBILE_CARD_STEP,
  } as CSSProperties;
  return <section style={travel} ref={hostRef} className="projects-gallery" aria-label="Project gallery">
    <div ref={galleryRef} className="projects-gallery__sticky">
      <nav className="projects-rail" aria-label="Choose project"><ProjectPagination projects={projects} active={active} choose={goTo} /></nav>
      <div className="projects-gallery__info">
        {filters}
        <div className="projects-gallery__copy" aria-live="polite">
          <h2>{project.name}</h2>
          <ul>{project.services.map(service => <li key={service}>{service}</li>)}</ul>
          <p>{project.listingDescription || project.introduction}</p>
        </div>
        <ViewToggle view={view} setView={setView} labels={settings} />
      </div>
      <div className="projects-gallery__stage">
        <canvas ref={canvasRef} className="projects-paper-canvas" aria-hidden="true" />
        <Image className="projects-paper-fallback" loader={portfolioImageLoader} unoptimized={!isSanityPortfolioImage(project.listingImage.url)} src={project.listingImage.url} width={project.listingImage.width} height={project.listingImage.height} sizes="(max-width: 767px) 88vw, 64vw" alt={project.listingAlt || `${project.name} project`} priority />
        <Link href={`/projects/${project.slug}`} className="projects-paper-link" aria-label={`View ${project.name} case study`} />
      </div>
    </div>
  </section>;
}
