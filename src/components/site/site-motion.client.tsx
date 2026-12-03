"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { scrollMotionPolicy } from "@/lib/scroll-motion-policy";

// Existing pinned galleries, WebGL scenes, forms and drawers own their motion.
const ownedMotion = ".showcase, .brand-process, .point-to-pixel, .contact-form, .project-details-shell, .projects-gallery, .playground, [data-reveal], [data-site-motion='off']";
const revealTargets = "main h1, main > section > h2, main > section > p, main > section > header, .article-hero > div:first-child, .article-body > :is(h2,h3,p,blockquote,figure), .blog-intro > *, .blog-feature-copy > div, .blog-card, .careers-editorial > :is(h2,p), .career-detail__article > :is(h2,p), .projects-card, .preserved-page header, .preserved-page__content > :is(h2,h3,p,figure), .site-footer__top > *";
const parallaxTargets = ".article-hero-image img, .blog-cover img, .careers-statement__media img, .projects-card__image img, .article-body > figure img, .preserved-page__content figure img";
const frameSelector = ".article-hero-image, .blog-cover, .careers-media, .projects-card__image, figure";
const textTargets = "main h1, main > section > p, .article-body > :is(h2,h3,p,blockquote), .careers-editorial > :is(h2,p), .career-detail__article > :is(h2,p), [data-site-depth-copy] > :is(h1,h2,h3,p)";

type DepthElement = { element: HTMLElement; frame: HTMLElement; kind: "image" | "text"; top: number; height: number; current: number };

export function SiteMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = window.matchMedia("(min-width: 992px) and (hover: hover) and (pointer: fine)");
    let dispose = () => {};

    const setup = () => {
      dispose();
      if (reduced.matches) return;
      const policy = scrollMotionPolicy({ userAgent: navigator.userAgent, nativeTimeline: CSS.supports("animation-timeline: view()"), desktop: desktop.matches, reducedMotion: reduced.matches });

      let lenis: Lenis | undefined;
      let disposed = false;
      let frame = 0;
      let scanFrame = 0;
      let lastTime = 0;
      let viewportHeight = window.innerHeight;
      const revealed = new Set<HTMLElement>();
      const depth = new Map<HTMLElement, DepthElement>();
      const decorated = new Set<HTMLElement>();
      const imageFrames = new Set<HTMLElement>();
      const panels = new Set<Element>();
      const revealObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.siteReveal = "visible";
          revealObserver.unobserve(entry.target);
        });
      }, { rootMargin: "0px 0px -4% 0px", threshold: 0.08 });

      const syncSmoothing = () => {
        const blocked = document.body.style.overflow === "hidden" || !!document.querySelector(".project-details-shell.is-open");
        if (!policy.smoothWheel || blocked || pathname === "/playground") {
          lenis?.destroy();
          lenis = undefined;
        } else if (!lenis) {
          lenis = new Lenis({
            autoRaf: true,
            lerp: 0.13,
            smoothWheel: true,
            syncTouch: false,
            allowNestedScroll: true,
            stopInertiaOnNavigate: true,
            anchors: false,
            prevent: node => !!node.closest(".menu-overlay, .project-details-shell.is-open, .project-filter__menu, [data-native-scroll]"),
          });
        }
      };
      const lockObserver = new MutationObserver(syncSmoothing);
      lockObserver.observe(document.body, { attributes: true, attributeFilter: ["style"] });

      const paint = (time: number) => {
        frame = 0;
        if (disposed || document.hidden) return;
        const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.064) : 1 / 60;
        lastTime = time;
        const ease = 1 - Math.exp(-dt / 0.1);
        let moving = false;
        const scroll = window.scrollY;
        depth.forEach(item => {
          const top = item.top - scroll;
          if (top > viewportHeight + 100 || top + item.height < -100) return;
          const progress = Math.max(-1, Math.min(1, (top + item.height / 2 - viewportHeight / 2) / ((viewportHeight + item.height) / 2)));
          const distance = item.kind === "text" ? (desktop.matches ? 18 : 8) : Math.min(item.height * (desktop.matches ? 0.065 : 0.03), desktop.matches ? 44 : 18);
          const target = progress * distance * (item.kind === "image" ? -1 : 1);
          item.current += (target - item.current) * ease;
          if (Math.abs(target - item.current) > 0.05) moving = true;
          else item.current = target;
          item.element.style.setProperty("--site-parallax-y", `${item.current.toFixed(2)}px`);
        });
        if (moving) frame = requestAnimationFrame(paint);
        else lastTime = 0;
      };
      const requestPaint = () => {
        if (depth.size && !frame && !document.hidden) frame = requestAnimationFrame(paint);
      };
      const scan = () => {
        scanFrame = 0;
        if (disposed) return;
        viewportHeight = window.innerHeight;
        let stagger = 0;
        document.querySelectorAll<HTMLElement>(revealTargets).forEach(element => {
          if (revealed.has(element) || element.closest(ownedMotion) || element.classList.contains("section-selection") || element.classList.contains("sr-only")) return;
          // A container reveal is enough; avoid doubling the travel of its children.
          if (element.parentElement?.closest("[data-site-reveal]")) return;
          const style = getComputedStyle(element);
          const rect = element.getBoundingClientRect();
          if (style.display === "none" || style.position === "sticky" || style.position === "fixed" || style.transform !== "none" || rect.height < 2) return;
          revealed.add(element);
          element.style.setProperty("--site-reveal-delay", `${(stagger++ % 3) * 55}ms`);
          element.dataset.siteReveal = rect.top >= viewportHeight * 0.92 ? "pending" : "visible";
          if (element.dataset.siteReveal === "pending") revealObserver.observe(element);
        });
        document.querySelectorAll<HTMLElement>(parallaxTargets).forEach(image => {
          if (decorated.has(image) || image.closest(ownedMotion) || policy.depth === "off") return;
          const host = image.closest<HTMLElement>(frameSelector);
          if (!host) return;
          host.dataset.siteParallaxFrame = "";
          imageFrames.add(host);
          image.dataset.siteParallax = policy.depth;
          decorated.add(image);
          if (policy.depth === "raf") depth.set(image, { element: image, frame: host, kind: "image", top: 0, height: 0, current: 0 });
        });
        document.querySelectorAll<HTMLElement>(textTargets).forEach(element => {
          if (decorated.has(element) || element.closest(`${ownedMotion}, .process-faq, .section-selection`) || policy.depth === "off") return;
          const style = getComputedStyle(element);
          if (style.display === "none" || style.position === "sticky" || style.position === "fixed" || element.classList.contains("sr-only") || element.querySelector("button") || style.transform !== "none") return;
          element.dataset.siteTextParallax = policy.depth;
          decorated.add(element);
          if (policy.depth === "raf") depth.set(element, { element, frame: element, kind: "text", top: 0, height: 0, current: 0 });
        });
        depth.forEach((item, element) => {
          if (!element.isConnected) { depth.delete(element); return; }
          const rect = item.frame.getBoundingClientRect();
          item.top = rect.top + window.scrollY;
          item.height = rect.height;
        });
        document.querySelectorAll(".project-details-shell").forEach(panel => {
          if (panels.has(panel)) return;
          panels.add(panel);
          lockObserver.observe(panel, { attributes: true, attributeFilter: ["class"] });
        });
        syncSmoothing();
        requestPaint();
      };
      const scheduleScan = () => { if (!scanFrame) scanFrame = requestAnimationFrame(scan); };
      // Cancel wheel inertia before React performs a tab jump, opens a drawer,
      // or restores a case-study image. Those actions must remain immediate.
      const cancelInertia = (event: Event) => {
        if (event.type === "click" && !(event.target as Element)?.closest?.("a,button")) return;
        lenis?.scrollTo(window.scrollY, { immediate: true });
      };
      const revealFocus = (event: FocusEvent) => {
        const element = (event.target as Element)?.closest<HTMLElement>("[data-site-reveal='pending']");
        if (element) { element.dataset.siteReveal = "visible"; revealObserver.unobserve(element); }
      };
      const mutations = new MutationObserver(records => {
        // Counter text updates must not trigger a full layout scan every frame.
        if (records.some(record => Array.from(record.addedNodes).some(node => node.nodeType === 1))) scheduleScan();
      });
      mutations.observe(document.body, { childList: true, subtree: true });
      const onImageLoad = (event: Event) => { if (event.target instanceof HTMLImageElement) scheduleScan(); };
      window.addEventListener("scroll", requestPaint, { passive: true });
      window.addEventListener("resize", scheduleScan, { passive: true });
      document.addEventListener("load", onImageLoad, true);
      document.addEventListener("click", cancelInertia, true);
      document.addEventListener("keydown", cancelInertia, true);
      document.addEventListener("focusin", revealFocus);
      document.addEventListener("visibilitychange", requestPaint);
      scheduleScan();

      dispose = () => {
        disposed = true;
        cancelAnimationFrame(frame);
        cancelAnimationFrame(scanFrame);
        lenis?.destroy();
        revealObserver.disconnect();
        lockObserver.disconnect();
        mutations.disconnect();
        window.removeEventListener("scroll", requestPaint);
        window.removeEventListener("resize", scheduleScan);
        document.removeEventListener("load", onImageLoad, true);
        document.removeEventListener("click", cancelInertia, true);
        document.removeEventListener("keydown", cancelInertia, true);
        document.removeEventListener("focusin", revealFocus);
        document.removeEventListener("visibilitychange", requestPaint);
        revealed.forEach(element => { delete element.dataset.siteReveal; element.style.removeProperty("--site-reveal-delay"); });
        decorated.forEach(element => {
          delete element.dataset.siteParallax;
          delete element.dataset.siteTextParallax;
          element.style.removeProperty("--site-parallax-y");
        });
        imageFrames.forEach(element => { delete element.dataset.siteParallaxFrame; });
      };
    };

    setup();
    reduced.addEventListener("change", setup);
    desktop.addEventListener("change", setup);
    return () => {
      dispose();
      reduced.removeEventListener("change", setup);
      desktop.removeEventListener("change", setup);
    };
  }, [pathname]);

  return null;
}
