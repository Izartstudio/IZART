"use client";

import { useSiteCopy } from "@/components/site/site-copy-provider.client";
import { useEffect, useRef } from "react";

export function PointToPixel() {
  const { home } = useSiteCopy();
  const hostRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const compact = window.matchMedia("(max-width: 991px), (max-height: 520px)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const steps = Array.from(host.querySelectorAll<HTMLElement>("[data-bridge-step]"));
    const connector = host.querySelector<HTMLElement>(".point-to-pixel__line-wrapper");
    let frame = 0;
    const update = () => {
      frame = 0;
      if (!compact.matches) return;
      const height = window.innerHeight;
      const activeSteps = steps.map(step => motion.matches || step.getBoundingClientRect().top <= height * .82);
      const bounds = connector?.getBoundingClientRect();
      steps.forEach((step, index) => step.classList.toggle("is-active", activeSteps[index]));
      if (bounds) {
        const progress = motion.matches ? 1 : Math.min(1, Math.max(0, (height * .7 - bounds.top) / Math.max(1, bounds.height)));
        host.style.setProperty("--bridge-line-progress", String(progress));
      }
    };
    const requestUpdate = () => { if (compact.matches && !frame) frame = window.requestAnimationFrame(update); };
    let nearby = false;
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      requestUpdate();
    }, { rootMargin: "100% 0px" });
    visibility.observe(host);
    const onScroll = () => { if (nearby) requestUpdate(); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", requestUpdate);
    window.addEventListener("pageshow", requestUpdate);
    motion.addEventListener("change", requestUpdate);
    return () => {
      visibility.disconnect();
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", requestUpdate);
      window.removeEventListener("pageshow", requestUpdate);
      motion.removeEventListener("change", requestUpdate);
    };
  }, []);
  return <section ref={hostRef} className="point-to-pixel" aria-labelledby="point-to-pixel-title">
    <h2 id="point-to-pixel-title" className="sr-only">{[home.bridgeFrom, home.bridgePoint, home.bridgeTo, home.bridgePixel].join(" ")}</h2>
    <div className="point-to-pixel__item">
      <BridgePhrase leading={home.bridgeFrom} selected={home.bridgePoint} leadingAt={0.08} selectedAt={0.2} borderAt={0.32} />
    </div>
    <div className="point-to-pixel__line-wrapper" data-bridge-step data-bridge-at="0.44" aria-hidden="true">
      <span className="point-to-pixel__line" />
    </div>
    <div className="point-to-pixel__item">
      <BridgePhrase leading={home.bridgeTo} selected={home.bridgePixel} leadingAt={0.58} selectedAt={0.7} borderAt={0.82} pixel />
    </div>
  </section>;
}

function BridgePhrase({ leading, selected, leadingAt, selectedAt, borderAt, pixel = false }: { leading: string; selected: string; leadingAt: number; selectedAt: number; borderAt: number; pixel?: boolean }) {
  return <p className="point-to-pixel__phrase" aria-hidden="true">
    <span className="point-to-pixel__word" data-bridge-step data-bridge-at={leadingAt}>{leading}</span>{" "}
    <span className={`point-to-pixel__selection${pixel ? " is-pixel" : ""}`} data-bridge-step data-bridge-at={borderAt}>
      <span className="point-to-pixel__word" data-bridge-step data-bridge-at={selectedAt}>{selected}</span>
      <i className="selection-border selection-border--top" /><i className="selection-border selection-border--right" /><i className="selection-border selection-border--bottom" /><i className="selection-border selection-border--left" />
    </span>
  </p>;
}
