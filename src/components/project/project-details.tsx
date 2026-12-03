"use client";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { Project } from "@/content/project";
import { ProjectImageView } from "./project-image";

type GalleryAnchor = { panel: HTMLElement; fraction: number; viewportTop: number };

function captureAnchor(media: HTMLElement): GalleryAnchor {
  const panels = Array.from(media.children) as HTMLElement[];
  const panel = panels.find(item => item.getBoundingClientRect().bottom > 0) ?? panels.at(-1) ?? media;
  const rect = panel.getBoundingClientRect();
  return { panel, fraction: Math.max(0, -rect.top) / Math.max(1, rect.height), viewportTop: Math.max(0, rect.top) };
}

function restoreAnchor(anchor: GalleryAnchor) {
  const rect = anchor.panel.getBoundingClientRect();
  window.scrollTo({ top: window.scrollY + rect.top + anchor.fraction * rect.height - anchor.viewportTop, behavior: "instant" });
}

const easing = "cubic-bezier(.32, .72, 0, 1)";
const focusable = 'button, a[href], video[controls], [tabindex="0"]';

export function ProjectDetails({ project, children }: { project: Project; children: ReactNode }) {
  const shell = useRef<HTMLDivElement>(null);
  const gallery = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const workspace = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const origin = useRef({ scrollY: 0 });
  const animations = useRef<Animation[]>([]);
  const desktopTransition = useRef<{ from: DOMRect; anchor: GalleryAnchor } | null>(null);
  const busy = useRef(false);
  const [mobileDrawer, setMobileDrawer] = useState(false);
  const scrim = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [closingButton, setClosingButton] = useState<DOMRect | null>(null);
  const drawerClosing = closingButton !== null;
  const [settling, setSettling] = useState(false);
  const [placeholderHeight, setPlaceholderHeight] = useState(0);
  const details = project.details?.length ? project.details : [
    { _key: "overview", title: "Overview", body: project.introduction },
  ];
  const [expanded, setExpanded] = useState<string | null>(details[0]._key);
  const enabled = project.media.length > 0;

  useEffect(() => {
    const update = () => {
      if (open || !gallery.current) return;
      const { top, bottom, height } = gallery.current.getBoundingClientRect();
      // Show only while the viewport is within the case-study media.
      // Hide as soon as Latest Work starts entering the screen.
      const viewportHeight = window.innerHeight;
      const minimumBottom = Math.min(viewportHeight - 1, height * .8);
      setVisible(top <= viewportHeight * .14 && bottom >= minimumBottom);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const media = gallery.current!;
    const panel = surface.current!;
    const content = copy.current!;
    const previousOverflow = document.body.style.overflow;
    if (mobileDrawer) document.body.style.overflow = "hidden";
    const hero = document.querySelector<HTMLElement>(".project-hero");
    const previousInert = hero?.inert;
    if (hero) hero.inert = true;
    if (mobileDrawer) {
      const drawer = panel.parentElement!;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const animation = drawer.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], { duration: reduced ? 0 : 480, easing });
      const fade = scrim.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 0 : 480, easing });
      animations.current = fade ? [animation, fade] : [animation];
      content.inert = false;
      workspace.current?.focus({ preventScroll: true });
      animation.finished.then(() => { busy.current = false; closeButton.current?.focus({ preventScroll: true }); }).catch(() => {});
      return () => {
        animations.current.forEach(item => item.cancel());
        drawer.removeAttribute("style");
        document.body.style.overflow = previousOverflow;
        if (hero) hero.inert = previousInert || false;
      };
    }
    const transition = desktopTransition.current;
    if (transition) restoreAnchor(transition.anchor);
    const target = media.getBoundingClientRect();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reveal = content.animate([{ opacity: 0 }, { opacity: 1 }], { duration: reduced ? 0 : 360, easing });
    const expand = transition ? media.animate([
      { transform: `translate(${transition.from.left - target.left}px, ${transition.from.top - target.top}px) scale(${transition.from.width / target.width})` },
      { transform: "none" },
    ], { duration: reduced ? 0 : 600, easing }) : reveal;
    animations.current = expand === reveal ? [reveal] : [expand, reveal];
    content.inert = false;
    workspace.current?.focus({ preventScroll: true });
    Promise.all(animations.current.map(animation => animation.finished)).then(() => {
      busy.current = false;
      closeButton.current?.focus({ preventScroll: true });
    }).catch(() => {});
    return () => {
      animations.current.forEach(item => item.cancel());
      document.body.style.overflow = previousOverflow;
      if (hero) hero.inert = previousInert || false;
    };
  }, [open, mobileDrawer]);

  const show = () => {
    if (busy.current || !gallery.current || !trigger.current) return;
    busy.current = true;
    setClosingButton(null);
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    setMobileDrawer(mobile);
    desktopTransition.current = mobile ? null : { from: gallery.current.getBoundingClientRect(), anchor: captureAnchor(gallery.current) };
    const media = gallery.current.getBoundingClientRect();
    origin.current = { scrollY: window.scrollY };
    setPlaceholderHeight(media.height);
    setOpen(true);
  };
  const close = async () => {
    if (busy.current) return;
    busy.current = true;
    if (mobileDrawer) {
      const drawer = surface.current!.parentElement!;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      animations.current.forEach(animation => animation.cancel());
      const options = { duration: reduced ? 0 : 480, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" as FillMode };
      const bounds = drawer.getBoundingClientRect();
      const button = trigger.current!.getBoundingClientRect();
      // Lock the source rectangle: dynamic viewport units must not change mid-morph.
      Object.assign(drawer.style, { left: `${bounds.left}px`, top: `${bounds.top}px`, bottom: "auto", width: `${bounds.width}px`, height: `${bounds.height}px` });
      setClosingButton(button);
      copy.current!.inert = true;
      workspace.current?.focus({ preventScroll: true });
      const animation = drawer.animate([
        { transformOrigin: "top left", transform: "translate3d(0,0,0) scale(1,1)", borderRadius: "0px" },
        { transformOrigin: "top left", transform: `translate3d(${button.left - bounds.left}px,${button.top - bounds.top}px,0) scale(${button.width / bounds.width},${button.height / bounds.height})`, borderRadius: "0px" },
      ], options);
      const hideCopy = copy.current!.animate([{ opacity: 1 }, { opacity: 0 }], { ...options, duration: reduced ? 0 : 160 });
      const fade = scrim.current?.animate([{ opacity: 1 }, { opacity: 0 }], options);
      animations.current = fade ? [animation, fade, hideCopy] : [animation, hideCopy];
      try { await Promise.all(animations.current.map(item => item.finished)); } catch { return; }
      setSettling(true); setOpen(false);
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    animations.current.forEach(animation => animation.cancel());
    copy.current!.inert = true;
    workspace.current?.focus({ preventScroll: true });
    const fade = copy.current!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced ? 0 : 140, fill: "forwards" });
    animations.current = [fade];
    try { await fade.finished; } catch { busy.current = false; return; }
    // Read the current panel after the fade, so any intervening scroll is retained.
    desktopTransition.current = { from: gallery.current!.getBoundingClientRect(), anchor: captureAnchor(gallery.current!) };
    setSettling(true);
    setOpen(false);
  };

  useLayoutEffect(() => {
    if (open || !settling) return;
    if (!mobileDrawer && desktopTransition.current && gallery.current) {
      const { from, anchor } = desktopTransition.current;
      restoreAnchor(anchor);
      const media = gallery.current;
      const target = media.getBoundingClientRect();
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const animation = media.animate([
        { transform: `translate(${from.left - target.left}px, ${from.top - target.top}px) scale(${from.width / target.width})` },
        { transform: "none" },
      ], { duration: reduced ? 0 : 500, easing });
      animations.current = [animation];
      trigger.current?.focus({ preventScroll: true });
      animation.finished.then(() => {
        desktopTransition.current = null;
        busy.current = false;
        setSettling(false);
      }).catch(() => {});
      return () => animation.cancel();
    }
    // Mobile keeps its drawer morph and restores the unchanged underlying page.
    window.scrollTo({ top: origin.current.scrollY, behavior: "instant" });
    trigger.current?.focus({ preventScroll: true });
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        setSettling(false);
        busy.current = false;
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [open, settling, mobileDrawer]);

  return <>
    <div ref={shell} className={`project-details-shell${open ? " is-open" : ""}`} style={open && mobileDrawer ? { height: placeholderHeight } : undefined}>
      <div ref={workspace} className="project-details-workspace" tabIndex={-1} role={open ? "dialog" : undefined} aria-modal={open && mobileDrawer || undefined} aria-label={open ? `${project.name} project details` : undefined}
        onKeyDown={event => {
          if (!open) return;
          if (event.key === "Escape") { event.preventDefault(); void close(); }
          if (event.key === "Tab" && mobileDrawer) {
            const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(focusable)).filter(item => !item.closest('[inert]') && item.getClientRects().length);
            const first = items[0]; const last = items[items.length - 1];
            if (document.activeElement === workspace.current) { event.preventDefault(); (event.shiftKey ? last : first)?.focus(); }
            else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
          }
        }}>
        {open && <button ref={scrim} className="project-details-scrim" tabIndex={-1} aria-label="Close project details" onClick={() => void close()} />}
        {closingButton && open && <div className="project-details-trigger is-visible project-details-morph-label" aria-hidden="true" style={{ left: closingButton.left, top: closingButton.top, width: closingButton.width, height: closingButton.height }}><span>Project Details</span><span>[ + ]</span></div>}
        {enabled && <div className="project-details-panel" inert={!open} aria-hidden={!open}>
          <div ref={surface} className={`project-details-surface${drawerClosing ? " is-morphing-to-trigger" : ""}`} />

          <div ref={copy} className="project-details-copy" tabIndex={open ? 0 : -1} role="region" aria-label="Project description">
            <button ref={closeButton} className="project-details-close" aria-label="Close project details" onClick={() => void close()}><span aria-hidden="true">[ − ]</span></button>
          <div className="project-details-brand">{project.logo ? <ProjectImageView image={project.logo} alt={`${project.client} logo`} sizes="180px" /> : <p>{project.name}</p>}</div>
          <div className="project-accordion">{details.map((detail, index) => {
            const active = expanded === detail._key;
            const id = `project-detail-${index}`;
            return <div className={`project-accordion-item${active ? " is-expanded" : ""}`} key={detail._key}>
              <h2><button aria-expanded={active} aria-controls={id} onClick={() => setExpanded(active ? null : detail._key)}>{detail.title}<span aria-hidden="true">{active ? "[ − ]" : "[ + ]"}</span></button></h2>
              <div id={id} className="project-accordion-body" inert={!active}><div>{detail.body.split(/\n\s*\n/).map((paragraph, i) => <p key={i}>{paragraph}</p>)}</div></div>
            </div>;
          })}</div>
          </div>
        </div>}
        <div ref={gallery} id="case-study-media" className="project-media project-details-gallery" inert={open && mobileDrawer} tabIndex={open ? 0 : undefined} role={open ? "region" : undefined} aria-label={open ? "Case-study images and videos" : undefined}>{children}</div>
      </div>
    </div>
    {enabled && <button ref={trigger} className={`project-details-trigger${visible ? " is-visible" : ""}${open ? " is-expanded" : ""}${settling ? " is-settling" : ""}`} aria-haspopup="dialog" aria-expanded={open} tabIndex={visible && !open ? 0 : -1} onClick={show}><span>Project Details</span><span aria-hidden="true">[ + ]</span></button>}
  </>;
}
