"use client";
import { industryDirectory } from "@/content/industry-directory";
import { SocialIcon } from "./social-icon";
import { useSiteCopy } from "./site-copy-provider.client";
import { HomeLink } from "@/components/site/home-link.client";
import Image from "next/image";
import { NavigationContrast } from "./navigation-contrast";
import Link from "@/components/site/transition-link.client";
import { usePathname } from "next/navigation";
import type { MouseEvent } from "react";
import { useEffect, useState, useRef } from "react";
import type { MenuProject } from "@/sanity/projects";
import { ArrowIcon, SiteButton } from "./site-button";

type Item = { label: string; href?: string; children?: { label: string; href: string }[] };
const sections: Record<string, Item[]> = {
  Services: [
    { label: "Branding", href: "/services/branding" },
    { label: "Digital Ecosystem", href: "/services/digital-ecosystem", children: [{ label: "Website Design", href: "/services/digital-ecosystem/website-design" }, { label: "Webflow Development", href: "/services/digital-ecosystem/webflow-development" }, { label: "App Development", href: "/services/digital-ecosystem/app-development" }] },
    { label: "Brand Growth", href: "/services/brand-growth", children: [{ label: "Campaign Strategy", href: "/services/brand-growth/campaign-strategy" }, { label: "Social Media", href: "/services/brand-growth/social-media" }, { label: "Content Systems", href: "/services/brand-growth/content-systems" }] },
    { label: "Brand Launch & Campaign Planning", href: "/services/brand-launch", children: [{ label: "Launch Strategy", href: "/services/brand-launch/launch-strategy" }, { label: "Creative Campaigns", href: "/services/brand-launch/creative-campaigns" }] },
    { label: "Spatial Design", href: "/services/spatial-design", children: [{ label: "Retail Design", href: "/services/spatial-design/retail-design" }, { label: "Exhibition Design", href: "/services/spatial-design/exhibition-design" }] },
  ],
  Industries: industryDirectory.map(group => ({
    label: group.title,
    children: group.specialties.map(page => ({ label: page.title, href: `/industries/${page.slug}` })),
  })),
  Resources: [{ label: "Insights", href: "/blogs" }, { label: "Case Studies", href: "/projects" }, { label: "Authors", href: "/authors" }],
};
const sectionPages: Partial<Record<string, string>> = { Services: "/services" };
const socials = [["Instagram", "https://www.instagram.com/izart_studio/", "ig"], ["Behance", "https://www.behance.net/izartstudio_", "Bē"], ["Pinterest", "https://in.pinterest.com/izartstudio/", "p"], ["LinkedIn", "https://www.linkedin.com/company/izart-media", "in"]] as const;

const primaryLinks = [
  ["Services", "/services"], ["Portfolio", "/projects"],
  ["Careers", "/careers"], ["Manifesto", "/manifesto"],
] as const;

export function SiteNavigation({ project }: { project: MenuProject | null }) {
  const { navigation: copy } = useSiteCopy();
  const labels: Record<string, string> = {
    Services: copy.services, Industries: copy.industries, Resources: copy.resources, Portfolio: copy.portfolio,
    Careers: copy.careers, Manifesto: copy.manifesto,
  };
  const itemLabels: Record<string, string> = {
    Branding: copy.branding, "Digital Ecosystem": copy.digitalEcosystem, "Website Design": copy.websiteDesign,
    "Webflow Development": copy.webflowDevelopment, "App Development": copy.appDevelopment, "Brand Growth": copy.brandGrowth,
    "Campaign Strategy": copy.campaignStrategy, "Social Media": copy.socialMedia, "Content Systems": copy.contentSystems,
    "Brand Launch & Campaign Planning": copy.brandLaunch, "Launch Strategy": copy.launchStrategy, "Creative Campaigns": copy.creativeCampaigns,
    "Spatial Design": copy.spatialDesign, "Retail Design": copy.retailDesign, "Exhibition Design": copy.exhibitionDesign,
    "Consumer Brands": copy.consumerBrands, Technology: copy.technology, "Real Estate": copy.realEstate, Hospitality: copy.hospitality,
    Insights: copy.insights, "Case Studies": copy.caseStudies, Authors: copy.authors,
  };
  const itemLabel = (label: string) => itemLabels[label] || label;
  const pathname = usePathname();
  const currentPage = (href: string) => pathname === href ? "page" as const : undefined;
  const [compact, setCompact] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 991px)");
    const update = () => setCompact(query.matches);
    update(); query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const [open, setOpen] = useState(false);
  const [present, setPresent] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [section, setSection] = useState<string | null>(null);
  const [child, setChild] = useState<string | null>(null);
  const mobileItem = section ? sections[section]?.find(item => item.label === child) : undefined;
  const mobileHeadingRef = useRef<HTMLHeadingElement>(null);
  const close = () => setOpen(false);
  useEffect(() => {
    if (!compact || !open || !section) return;
    menuRef.current?.scrollTo(0, 0);
    mobileHeadingRef.current?.focus({ preventScroll: true });
  }, [compact, open, section, child]);
  useEffect(() => {
    if (!open) return;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") { close(); toggleRef.current?.focus(); }
      if (event.key !== "Tab") return;
      const controls = [...(menuRef.current?.querySelectorAll<HTMLElement>('a[href],button:not(:disabled)') || []), ...(toggleRef.current ? [toggleRef.current] : [])].filter(node => node.getClientRects().length && !node.closest("[inert]"));
      const index = controls.indexOf(document.activeElement as HTMLElement);
      if (event.shiftKey && index <= 0) { event.preventDefault(); controls.at(-1)?.focus(); }
      else if (!event.shiftKey && (index < 0 || index === controls.length - 1)) { event.preventDefault(); controls[0]?.focus(); }
    };
    addEventListener("keydown", escape);
    return () => { document.body.style.overflow = old; removeEventListener("keydown", escape); };
  }, [open]);
  useEffect(() => {
    if (open) return;
    const resetTimer = window.setTimeout(() => {
      setPresent(false);
      setSection(null);
      setChild(null);
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520);
    return () => window.clearTimeout(resetTimer);
  }, [open]);
  useEffect(() => {
    let previousY = Math.max(window.scrollY, 0);
    let frame = 0;
    const update = () => {
      frame = 0;
      const currentY = Math.max(window.scrollY, 0);
      const delta = currentY - previousY;
      if (present || currentY < 80) setHidden(false);
      else if (delta > 5) setHidden(true);
      else if (delta < -5) setHidden(false);
      previousY = currentY;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [present]);
  const activate = (name: string) => {
    setSection(name);
    setChild(null);
    if (compact) menuRef.current?.scrollTo(0, 0);
  };
  const showDefault = () => { setSection(null); setChild(null); };
  const activateChild = (item: Item) => { if (!compact && item.children) setChild(item.label); };
  const followSecondaryLink = (event: MouseEvent<HTMLAnchorElement>, item: Item) => {
    if (item.children && window.matchMedia("(hover: none)").matches && child !== item.label) {
      event.preventDefault();
      setChild(item.label);
      return;
    }
    close();
  };
  return <>
    <NavigationContrast />
    <div ref={menuRef} id="open-menu-navigation" className={`menu-overlay${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open ? true : undefined}>
      {compact && section && <div className="menu-overlay__backbar"><button type="button" onClick={() => { if (child) setChild(null); else showDefault(); menuRef.current?.scrollTo(0, 0); }}><ArrowIcon /> {child ? labels[section] : copy.back}</button></div>}
      <div className={`menu-overlay__body${section ? " has-section" : ""}${child ? " has-child" : ""}`}>
        {compact && section && <div className="menu-overlay__mobile-heading">
          <p>{copy.back} / {labels[section]}{mobileItem && ` / ${itemLabel(mobileItem.label)}`}</p>
          <h2 ref={mobileHeadingRef} tabIndex={-1}>
            {mobileItem
              ? mobileItem.href
                ? <Link href={mobileItem.href} onClick={close}>{itemLabel(mobileItem.label)}<ArrowIcon /></Link>
                : itemLabel(mobileItem.label)
              : sectionPages[section]
                ? <Link href={sectionPages[section]} onClick={close}>{labels[section]}<ArrowIcon /></Link>
                : labels[section]}
          </h2>
        </div>}
        <div className="menu-overlay__primary">
          <div className="menu-overlay__main-links">
            {Object.keys(sections).map(name => {
              const href = sectionPages[name];
              if (compact) return <button type="button" key={name} onClick={() => activate(name)} aria-expanded={section === name}><span>{labels[name]}</span><ArrowIcon /></button>;
              if (!href) return <button type="button" className={section === name ? "is-active" : ""} key={name} onClick={() => activate(name)} onPointerEnter={event => { if (!compact && event.pointerType === "mouse") activate(name); }} onFocus={() => { if (!compact) activate(name); }} aria-expanded={section === name}><span>{labels[name]}</span><ArrowIcon /></button>;
              return <div className={`menu-overlay__section-link${section === name ? " is-active" : ""}`} key={name} onPointerEnter={event => { if (!compact && event.pointerType === "mouse") activate(name); }}>
                <Link href={href} onClick={close} onFocus={() => { if (!compact) activate(name); }} aria-current={currentPage(href)}><span>{labels[name]}</span><ArrowIcon /></Link>
                <button className="menu-overlay__section-toggle" type="button" aria-label={`Show ${name} submenu`} aria-expanded={section === name} onClick={() => activate(name)}><ArrowIcon /></button>
              </div>;
            })}
            <Link href="/projects" onClick={close} onPointerEnter={() => { if (!compact) showDefault(); }} onFocus={() => { if (!compact) showDefault(); }}>{copy.portfolio}</Link>
            <Link href="/careers" onClick={close} onPointerEnter={() => { if (!compact) showDefault(); }} onFocus={() => { if (!compact) showDefault(); }}>{copy.careers}</Link>
          </div>
          {compact && <Link className="menu-overlay__mobile-cta menu-overlay__mobile-quote" href="/contact" onClick={close}>{copy.quote}<ArrowIcon /></Link>}
        </div>
        {project && <article className={`menu-overlay__project${section ? "" : " is-visible"}`} aria-hidden={Boolean(section)} inert={section ? true : undefined}>
          <div className="menu-overlay__project-media"><Image src={project.image.url} alt={`${project.name} project artwork`} width={project.image.width} height={project.image.height} sizes="(max-width: 991px) 85vw, 46vw" /></div>
          <div className="menu-overlay__project-copy">
            <p>{copy.latestProject}{project.industry && ` · ${project.industry}`}{compact && project.year && ` · ${project.year}`}</p>
            <h2>{project.name.toUpperCase()}</h2>
          </div>
          {compact
            ? <Link className="menu-overlay__mobile-project-link" href={`/projects/${project.slug}`} onClick={close} aria-label={`View ${project.name}`}><ArrowIcon /></Link>
            : <SiteButton custom className="site-button menu-overlay__project-cta" href={`/projects/${project.slug}`} onClick={close}>{copy.viewProject} <span aria-hidden="true">→</span></SiteButton>}
        </article>}
        {compact && mobileItem ? <nav className="menu-overlay__secondary is-visible" aria-label={`${mobileItem.label} pages`}>
          {mobileItem.children?.map(page => <div className="menu-overlay__mobile-service" key={page.href}>
            <div className="menu-overlay__mobile-row">
              <Link href={page.href} onClick={close}>{page.label === "Webflow Development" ? copy.mobileWebsiteDevelopment : itemLabel(page.label)}<ArrowIcon /></Link>
            </div>
          </div>)}
        </nav> : Object.entries(sections).map(([sectionName, sectionItems]) => <nav className={`menu-overlay__secondary${section === sectionName ? " is-visible" : ""}`} aria-label={`${sectionName} navigation`} aria-hidden={section !== sectionName} inert={section !== sectionName ? true : undefined} key={sectionName}>
          {sectionItems.map(item => compact ? <div className="menu-overlay__mobile-service" key={item.label}>
            <div className="menu-overlay__mobile-row">
              {item.children
                ? <button type="button" aria-label={`Explore ${itemLabel(item.label)}`} onClick={() => setChild(item.label)}>
                    {itemLabel(item.label)}<ArrowIcon />
                  </button>
                : item.href && <Link href={item.href} onClick={close}>{itemLabel(item.label)}</Link>}
            </div>
          </div> : item.href
            ? <Link href={item.href} className={child === item.label ? "is-active" : ""} key={item.label} onClick={event => followSecondaryLink(event, item)} onPointerEnter={() => activateChild(item)} onFocus={() => activateChild(item)} aria-expanded={item.children ? child === item.label : undefined}><span>{itemLabel(item.label)}</span>{item.children && <ArrowIcon />}</Link>
            : <button type="button" className={child === item.label ? "is-active" : ""} key={item.label} onClick={() => activateChild(item)} onPointerEnter={() => activateChild(item)} onFocus={() => activateChild(item)} aria-expanded={child === item.label}><span>{itemLabel(item.label)}</span><ArrowIcon /></button>)}
        </nav>)}
        {!compact && Object.entries(sections).flatMap(([sectionName, sectionItems]) => sectionItems.filter(item => item.children).map(item => <nav className={`menu-overlay__tertiary${section === sectionName && child === item.label ? " is-visible" : ""}`} aria-label={`${item.label} pages`} aria-hidden={section !== sectionName || child !== item.label} inert={section !== sectionName || child !== item.label ? true : undefined} key={`${sectionName}-${item.label}`}>
          {item.children!.map(page => <Link href={page.href} key={page.label} onClick={close}>{itemLabel(page.label)}</Link>)}
        </nav>))}
        {compact && section && <Link className="menu-overlay__mobile-cta menu-overlay__mobile-quote" href="/contact" onClick={close}>{copy.quote}<ArrowIcon /></Link>}
      </div>
      <nav className="menu-overlay__social" aria-label="Social media">{socials.map(([label, href, icon]) => <a href={href} target="_blank" rel="noreferrer" key={label} aria-label={label}><i aria-hidden="true"><SocialIcon icon={icon} /></i><span>{label}</span></a>)}</nav>
    </div>
    <header className={`site-nav${hidden ? " is-hidden" : ""}${open ? " is-menu-open" : ""}`}>
    <div className="site-nav__backdrop" aria-hidden="true"><span /><span /><span /><span /></div>
    <div className="site-nav__inner">
      <HomeLink className="site-nav__logo" aria-label="Izart Studio home" onClick={close}><Image src="/assets/site/logo.svg" alt="Izart Studio" width={157} height={20} priority /></HomeLink>
      <nav className="site-nav__links" aria-label="Primary navigation">
        {primaryLinks.map(([label, href]) => <Link key={href} href={href} aria-current={currentPage(href)} onClick={close}>{labels[label] || label}</Link>)}
      </nav>
      <div className="site-nav__actions"><SiteButton className="site-nav__quote" href="/contact" icon={<ArrowIcon />}>{copy.quote}</SiteButton><button ref={toggleRef} className="site-nav__menu" type="button" aria-expanded={open} aria-controls="open-menu-navigation" aria-label={open ? copy.menuClose : copy.menuOpen} onClick={() => { if (open) close(); else { setHidden(false); setPresent(true); setOpen(true); } }}><span /><span /><span /></button></div>
    </div>
    </header>
  </>;
}
