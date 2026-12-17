"use client";

import { usePathname } from "next/navigation";
import Image from "next/image";
import { useEffect, useRef, type CSSProperties } from "react";
import { transitionEvent, type TransitionRequest } from "./transition-link.client";
import styles from "./page-transition.module.css";
import { heroLeftImages, heroRightImages } from "@/content/hero-images";

export function PageTransition() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const reveal = useRef<(() => void) | null>(null);
  const destination = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const overlay = root.current;
    if (!overlay) return;
    const panels = Array.from(overlay.querySelectorAll<HTMLElement>("[data-panel]"));
    const pixelField = overlay.querySelector<HTMLElement>("[data-pixels]")!;
    const flowLayer = overlay.querySelector<HTMLElement>("[data-flow]")!;
    const flowImages = overlay.querySelector<HTMLElement>("[data-flow-images]")!;
    let pixels: { element: HTMLElement; distance: number; noise: number }[] = [];
    let pixelVariant = false;
    let flowVariant = false;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let animations: Animation[] = [];
    let timeout: ReturnType<typeof setTimeout> | undefined;
    let holdTimeout: ReturnType<typeof setTimeout> | undefined;
    let coveredAt = 0;
    let active = false;
    let disposed = false;

    const reset = () => {
      active = false;
      clearTimeout(timeout);
      clearTimeout(holdTimeout);
      overlay.dataset.phase = "idle";
      animations.forEach(animation => animation.cancel());
      animations = [];
      pixels = [];
      pixelField.replaceChildren();
      pixelField.style.removeProperty("background-color");
      flowImages.replaceChildren();
      flowLayer.style.removeProperty("--flow-project-color");
      reveal.current = null;
    };

    const open = () => {
      if (!active || overlay.dataset.phase === "reveal") return;
      const remainingHold = 350 - (performance.now() - coveredAt);
      if (overlay.dataset.phase === "hold" && remainingHold > 0) {
        clearTimeout(holdTimeout);
        holdTimeout = setTimeout(open, remainingHold);
        return;
      }
      clearTimeout(timeout);
      overlay.dataset.phase = "reveal";
      if (pixelVariant) pixelField.style.backgroundColor = "#050805";
      animations.forEach(animation => animation.cancel());
      animations = flowVariant ? [flowLayer.animate([
        { clipPath: "ellipse(150% 150% at 65% 55%)", opacity: 1 },
        { clipPath: "ellipse(85% 110% at 35% 45%)", opacity: 1, offset: .35 },
        { clipPath: "ellipse(0% 0% at 20% 35%)", opacity: 0 },
      ], { duration: 850, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" })] : pixelVariant ? [pixelField.animate([
        { transform: "translateY(0)" },
        { transform: "translateY(-101%)" },
      ], { duration: 750, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" })] : panels.map((panel, index) => panel.animate([
        { transform: "translateZ(0) scale(1)", opacity: 1 },
        { transform: `translateZ(180px) rotateX(${index < 8 ? -7 : 7}deg) scale(1.12)`, opacity: 0 },
      ], { duration: 650, delay: Math.hypot(index % 4 - 1.5, Math.floor(index / 4) - 1) * 65, easing: "cubic-bezier(.65,0,.35,1)", fill: "both" }));
      void Promise.all(animations.map(animation => animation.finished)).then(reset).catch(() => {});
    };
    reveal.current = open;

    const start = (event: Event) => {
      const request = (event as CustomEvent<TransitionRequest>).detail;
      if (reduced.matches || active || document.hidden) return;
      request.accepted = true;
      active = true;
      pixelVariant = request.variant === "pixels";
      flowVariant = request.variant === "flow";
      overlay.dataset.variant = request.variant || "default";
      if (flowVariant) {
        const galleryImage = document.querySelector<HTMLImageElement>(".projects-index[data-view='gallery'] .projects-paper-fallback");
        const gridImages = Array.from(document.querySelectorAll<HTMLImageElement>(".projects-index[data-view='grid'] .projects-card__image img"));
        const currentImage = galleryImage || gridImages.find(image => {
          const bounds = image.getBoundingClientRect();
          return bounds.bottom > 0 && bounds.top < innerHeight;
        });
        const theme = document.querySelector(".projects-backdrop .is-visible");
        const color = theme ? getComputedStyle(theme).getPropertyValue("--project-blob-one").trim() : "";
        if (color) flowLayer.style.setProperty("--flow-project-color", color);
        const sources = [currentImage?.currentSrc || currentImage?.src || heroLeftImages[0], heroRightImages[0], heroLeftImages[2]];
        sources.forEach((source, index) => {
          const image = document.createElement("img");
          image.src = source;
          image.alt = "";
          image.decoding = "async";
          image.style.setProperty("--image-index", String(index));
          flowImages.appendChild(image);
        });
      }
      if (pixelVariant) {
        const size = Math.max(18, Math.ceil(Math.max(innerWidth, innerHeight) / 48));
        const columns = Math.ceil(innerWidth / size);
        const rows = Math.ceil(innerHeight / size);
        pixelField.style.setProperty("--pixel-columns", String(columns));
        pixelField.style.setProperty("--pixel-rows", String(rows));
        const fragment = document.createDocumentFragment();
        pixels = Array.from({ length: columns * rows }, (_, index) => {
          const element = document.createElement("span");
          fragment.appendChild(element);
          const x = (index % columns + .5) / columns - .5;
          const y = (Math.floor(index / columns) + .5) / rows - .5;
          return { element, distance: Math.hypot(x, y) / Math.SQRT1_2, noise: ((index * 73 + 19) % 101) / 101 };
        });
        pixelField.replaceChildren(fragment);
      }
      if (destination.current) destination.current.textContent = request.destination;
      reveal.current = open;
      overlay.dataset.phase = "cover";
      animations = flowVariant ? [flowLayer.animate([
        { clipPath: "ellipse(0% 0% at 75% 65%)", opacity: 0 },
        { clipPath: "ellipse(65% 95% at 65% 55%)", opacity: 1, offset: .6 },
        { clipPath: "ellipse(150% 150% at 65% 55%)", opacity: 1 },
      ], { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" })] : pixelVariant ? pixels.map(({ element, distance, noise }) => element.animate([
        { transform: "scale(.15)", opacity: 0, backgroundColor: "#35de12" },
        { transform: "scale(1)", opacity: 1, backgroundColor: "#1d4c0f", offset: .4 },
        { transform: "scale(1)", opacity: 1, backgroundColor: "#050805" },
      ], { duration: 260, delay: distance * 220 + noise * 75, easing: "steps(5, end)", fill: "both" })) : panels.map((panel, index) => panel.animate([
        { transform: `translateZ(-240px) rotateX(${index < 8 ? 12 : -12}deg) scale(.78)`, opacity: 0 },
        { transform: "translateZ(0) scale(1)", opacity: 1 },
      ], { duration: 500, delay: (1.81 - Math.hypot(index % 4 - 1.5, Math.floor(index / 4) - 1)) * 45, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" }));
      // Navigation starts as soon as the shutter closes; never delay for a timer.
      void Promise.all(animations.map(animation => animation.finished)).then(() => {
        if (disposed || !active) return;
        overlay.dataset.phase = "hold";
        coveredAt = performance.now();
        request.navigate();
      }).catch(() => { if (!disposed) reset(); });
      // A cancelled, failed or slow route must never leave the screen covered.
      timeout = setTimeout(open, 2500);
    };

    window.addEventListener(transitionEvent, start);
    window.addEventListener("pageshow", reset);
    return () => {
      disposed = true;
      window.removeEventListener(transitionEvent, start);
      window.removeEventListener("pageshow", reset);
      reset();
    };
  }, []);

  useEffect(() => { reveal.current?.(); }, [pathname]);

  return <div ref={root} className={styles.transition} data-phase="idle" aria-hidden="true">
    <div className={styles.flow} data-flow>
      <div className={styles.flowColors}><i /><i /><i /></div>
      <div className={styles.flowImages} data-flow-images />
      <div className={styles.flowVeil} />
    </div>
    <div className={styles.pixelField} data-pixels />
    <div className={styles.panels}>
      {Array.from({ length: 12 }, (_, index) => <div key={index} className={styles.panel} data-panel />)}
    </div>
    <div className={styles.atmosphere} />
    <div className={styles.depth}>
      {[0, 1, 2, 3].map(index => <div key={index} className={styles.portal} style={{ "--depth": index } as CSSProperties}>
        <i /><i /><i /><i />
      </div>)}
    </div>
    <div className={styles.signature}>
      <span className={styles.crosshair} />
      <Image src="/assets/site/logo.svg" alt="" width={220} height={28} className={styles.wordmark} />
      <span ref={destination} className={styles.destination} />
    </div>
  </div>;
}
