"use client";
import { useSiteCopy } from "@/components/site/site-copy-provider.client";
import { useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode, type CSSProperties } from "react";
import { ProjectFilter } from "./project-filter";
import { ProjectBackdrop } from "./gallery/project-backdrop";
import { ProjectsGallery } from "./gallery/projects-gallery";
import { useProjectGallery } from "./gallery/use-project-gallery";
import { ProjectsGrid } from "./grid/projects-grid";
import { ProjectNavigationTheme } from "./project-navigation-theme.client";
import { createProjectTheme } from "@/lib/project-theme";
import type { PortfolioSettings } from "@/content/portfolio-page";
import type { ListingProject, ProjectsView } from "./project-types";
import { MOBILE_QUERY } from "./gallery/constants";

const subscribeMobile = (callback: () => void) => {
  const query = window.matchMedia(MOBILE_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
};
const getMobile = () => window.matchMedia(MOBILE_QUERY).matches;
const getServerMobile = () => false;

const industriesBySlug: Record<string, string[]> = {
    "10x10": ["Exhibitions & Events"], benicio: ["Real Estate"], loupe: ["Jewellery"], ritva: ["Fashion"],
    "soak-studio": ["Beauty & Wellness"], seraano: ["Real Estate"], plattr: ["Food & Beverage"], "dogs-and-cats": ["Pet Care"],
  };

const industryLabels = (project: ListingProject) => project.industries?.length ? project.industries : industriesBySlug[project.slug] || [];

export function ProjectsIndex({ projects, settings }: { projects: ListingProject[]; settings: PortfolioSettings }) {
  const { portfolio: copy } = useSiteCopy();
  const [view, setView] = useState<ProjectsView>(settings.defaultView);
  const mobile = useSyncExternalStore(subscribeMobile, getMobile, getServerMobile);
  const [service, setService] = useState("");
  const [industry, setIndustry] = useState("");
  const serviceMatches = (project: ListingProject) => !service || project.services.includes(service);
  const industryMatches = (project: ListingProject) => !industry || industryLabels(project).includes(industry);
  // Both menus use the full project collection so every combination stays selectable.
  const { serviceOptions, industryOptions } = useMemo(() => ({
    serviceOptions: [...new Set(projects.flatMap(project => project.services))].sort(),
    industryOptions: [...new Set(projects.flatMap(industryLabels))].sort(),
  }), [projects]);
  const filtered = projects.filter(project => serviceMatches(project) && industryMatches(project));

  const filters = <div className="projects-filters" aria-label="Filter projects">
    <ProjectFilter label={copy.services} allLabel={copy.allServices} value={service} options={serviceOptions} onChange={setService} />
    <ProjectFilter label={copy.industry} allLabel={copy.allIndustries} value={industry} options={industryOptions} onChange={setIndustry} />
    {(service || industry) && <button type="button" onClick={() => { setService(""); setIndustry(""); }}>{copy.clear}</button>}
    <span className="sr-only" role="status">{filtered.length} projects found</span>
  </div>;
  return <ProjectsResults key={filtered.map(project => project.slug).join("|")} projects={filtered} settings={settings} view={mobile ? "grid" : view} setView={setView} filters={filters} />;
}

function ProjectsResults({ projects, settings, view, setView, filters }: { projects: ListingProject[]; settings: PortfolioSettings; view: ProjectsView; setView: (view: ProjectsView) => void; filters: ReactNode }) {
  const { portfolio: copy } = useSiteCopy();
  const [gridActive, setGridActive] = useState(0);
  const resultsRef = useRef<HTMLElement>(null);
  const pendingView = useRef<{ index: number; restoreFocus: boolean } | null>(null);
  const galleryProjects = useMemo(() => projects.map(project => project.portfolioGalleryImage?.url ? {
    ...project,
    listingImage: project.portfolioGalleryImage,
    listingAlt: project.portfolioGalleryImage.alt,
  } : project), [projects]);
  const gallery = useProjectGallery(galleryProjects, view === "gallery");
  const { goTo } = gallery;

  const switchView = (next: ProjectsView) => {
    if (view === next) return;
    pendingView.current = {
      index: view === "gallery" ? gallery.active : gridActive,
      restoreFocus: Boolean(document.activeElement?.closest(".projects-toggle")),
    };
    if (next === "grid") setGridActive(gallery.active);
    setView(next);
  };

  useLayoutEffect(() => {
    const transition = pendingView.current;
    const results = resultsRef.current;
    if (!transition || !results) return;
    pendingView.current = null;

    const section = results.querySelector(view === "gallery" ? ".projects-gallery" : ".projects-grid-section");
    if (view === "gallery") {
      goTo(transition.index, true);
    } else if (transition.index === 0) {
      window.scrollTo({ top: 0, behavior: "instant" });
    } else {
      const card = section?.querySelectorAll(".projects-grid > li").item(transition.index);
      if (card) {
        const inset = Number.parseFloat(getComputedStyle(card).scrollMarginTop) || 0;
        const destination = card.getBoundingClientRect().top + window.scrollY - inset;
        const endOfResults = results.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
        window.scrollTo({ top: Math.max(0, Math.min(destination, endOfResults)), behavior: "instant" });
      }
    }
    if (transition.restoreFocus) {
      section?.querySelector<HTMLElement>('.projects-toggle [aria-pressed="true"]')?.focus({ preventScroll: true });
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section?.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
    }
  }, [view, goTo]);

  const theme = projects[view === "gallery" ? gallery.active : gridActive]?.theme || createProjectTheme([]);
  const backdrop = view === "gallery" ? gallery.backdrop : { current: 0, themes: [theme, theme] as [typeof theme, typeof theme] };
  const style = { "--project-bg": "#000", "--project-fg": "#fff", "--project-muted": "#d6d6d6" } as CSSProperties;
  if (!projects.length) return <main id="main" className="projects-index" style={style}>{filters}<h1>{settings.heading}</h1><p>{copy.empty}</p></main>;
  return <main ref={resultsRef} id="main" className="projects-index" data-view={view} style={style}>
    <ProjectNavigationTheme foreground="#fff" />
    <h1 className="sr-only">{settings.heading}</h1>
    <ProjectBackdrop {...backdrop} />
    <ProjectsGallery filters={filters} settings={settings} projects={galleryProjects} active={gallery.active} view={view} setView={switchView} hostRef={gallery.hostRef} galleryRef={gallery.galleryRef} canvasRef={gallery.canvasRef} goTo={gallery.goTo} />
    <ProjectsGrid filters={filters} settings={settings} projects={projects} view={view} setView={switchView} onActiveChange={setGridActive} />
  </main>;
}
