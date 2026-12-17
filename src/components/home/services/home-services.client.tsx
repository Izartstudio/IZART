"use client";

import { useSectionCursor } from "@/hooks/use-section-cursor";
import Image from "next/image";
import Link from "@/components/site/transition-link.client";
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ArrowIcon, SiteButton, SiteButtonBadge } from "@/components/site/site-button";
import { ScrollIndicator } from "@/components/site/scroll-indicator";
import type { HomeService, HomeServicesContent } from "@/content/home-services";
import styles from "./home-services.module.css";

export function HomeServices({ content, mobileArtwork }: { content: HomeServicesContent; mobileArtwork?: Record<string, string> }) {
  const { heading, introduction, learnMoreLabel, services } = content;
  const id = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = services.length;
  const cursorRef = useRef<HTMLSpanElement>(null);
  useSectionCursor(stageRef, cursorRef, ".service-learn-target");

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage || !count) return;
    let frame = 0;
    let current = 0;
    let target = 0;
    let previousTime = 0;
    let selected = -1;
    let firstFrame = true;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paint = (time: number) => {
      frame = 0;
      if (firstFrame) {
        current = target = readPosition() ?? target;
        firstFrame = false;
      }
      const dt = previousTime ? Math.min((time - previousTime) / 1000, .064) : 1 / 60;
      previousTime = time;
      current += (target - current) * (motion.matches ? 1 : 1 - Math.exp(-18 * dt));
      if (Math.abs(current - target) < .0001) current = target;
      stage.style.setProperty("--service-position", String(current));
      const next = Math.min(count - 1, Math.floor(current));
      if (next !== selected) { selected = next; setActive(next); }
      if (current !== target) frame = requestAnimationFrame(paint);
      else previousTime = 0;
    };
    const readPosition = () => {
      const { top, bottom } = track.getBoundingClientRect();
      const height = stage.offsetHeight;
      const travel = track.offsetHeight - height;
      track.toggleAttribute("data-pinned", travel > 0 && top <= 1 && bottom >= height - 1);
      return travel > 0 ? Math.min(count, Math.max(0, (-top / travel) * count)) : null;
    };
    const update = () => {
      const next = readPosition();
      if (next === null) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        firstFrame = true;
        selected = -1;
        previousTime = 0;
        return;
      }
      target = next;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    const schedule = update;

    let nearby = false;
    const visibility = new IntersectionObserver(([entry]) => {
      nearby = entry.isIntersecting;
      schedule();
    }, { rootMargin: "100% 0px" });
    visibility.observe(track);
    const onScroll = () => { if (nearby) schedule(); };
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pageshow", schedule);
    update();
    return () => {
      visibility.disconnect();
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pageshow", schedule);
      track.removeAttribute("data-pinned");
    };
  }, [count]);

  useEffect(() => {
    const tabs = tabsRef.current;
    const tab = tabs?.children.item(active);
    if (!(tab instanceof HTMLElement) || !tabs || tabs.scrollWidth <= tabs.clientWidth) return;
    tabs.scrollLeft = tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2;
  }, [active]);

  function select(index: number) {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;
    const start = window.scrollY + track.getBoundingClientRect().top;
    const travel = track.offsetHeight - stage.offsetHeight;
    if (travel <= 0) {
      setActive(index);
      return;
    }
    const offset = ((index + .5) / count) * travel;
    window.scrollTo({ top: start + offset, behavior: "instant" });
  }

  function moveTab(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = {
      ArrowLeft: (index + count - 1) % count,
      ArrowRight: (index + 1) % count,
      Home: 0,
      End: count - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(next);
    const tab = tabsRef.current?.children.item(next);
    if (tab instanceof HTMLElement) tab.focus({ preventScroll: true });
  }

  if (!count) return null;
  const service = services[Math.min(active, count - 1)];

  return (
    <section className={styles.section} aria-labelledby={`${id}-heading`}>
      <h2 className="sr-only" id={`${id}-heading`}>{heading}</h2>
      {introduction && <p className={styles.intro}>{introduction}</p>}
      <div ref={trackRef} className={styles.track} style={{ "--tab-count": count } as CSSProperties}>
        <div ref={stageRef} className={styles.stage}>
          {services.map((service, index) => (
            <div key={service.id} className={styles.background} data-active={active === index}
              style={{ "--service-index": index } as CSSProperties} aria-hidden="true">
              {Math.abs(index - active) <= 1 && <picture>
                {mobileArtwork?.[service.id] && <source media="(max-width: 767px)" srcSet={mobileArtwork[service.id]} />}
                <Image src={service.background.src} alt="" fill
                unoptimized={/\.png(?:\?|$)/i.test(service.background.src)}
                sizes="(max-aspect-ratio: 8/5) 160svh, 100vw"
                fetchPriority={index === active ? "auto" : "low"}
                style={{ "--artwork-position": service.background.position } as CSSProperties} />
              </picture>}
            </div>
          ))}
          <div className={styles.overlay} aria-hidden="true" />
          <div ref={tabsRef} className={styles.tabs} role="tablist" aria-label={heading}>
            {services.map((service, index) => (
              <button key={service.id} type="button" role="tab" id={`${id}-tab-${index}`}
                aria-selected={active === index} aria-controls={`${id}-panel-${index}`} tabIndex={active === index ? 0 : -1}
                onClick={() => select(index)} onKeyDown={event => moveTab(event, index)}>
                {service.title}
              </button>
            ))}
          </div>
          <div className={styles.panels}>
            <div className={styles.panel} id={
              `${id}-panel-${active}`
            } role="tabpanel" aria-labelledby={`${id}-tab-${active}`}>
              <ServiceDetails service={service} learnMoreLabel={learnMoreLabel} />
            </div>
            {services.map((item, index) => index !== active && (
              <div key={item.id} id={`${id}-panel-${index}`} role="tabpanel"
                aria-labelledby={`${id}-tab-${index}`} hidden />
            ))}
          </div>
          <Link className={`${styles.learn} service-learn-target`} href={service.href} aria-label={`${learnMoreLabel} about ${service.title}`}>
            <SiteButtonBadge className={styles.learnText}>{learnMoreLabel} <span aria-hidden="true">→</span></SiteButtonBadge>
          </Link>
          <div className={styles.steps} aria-hidden="true">
            {services.map((service, index) => <i key={service.id} data-active={active === index} />)}
          </div>
          <span ref={cursorRef} className={styles.cursor} aria-hidden="true"><span>{learnMoreLabel} →</span></span>
          <div className={styles.scrollCue}><ScrollIndicator /></div>
          <button className={styles.mobileScrollCue} type="button"
            aria-label={active < count - 1 ? "Show next service" : "Scroll past services"}
            onClick={() => {
              if (active < count - 1) select(active + 1);
              else if (trackRef.current) window.scrollTo({ top: window.scrollY + trackRef.current.getBoundingClientRect().bottom, behavior: "instant" });
            }}><ScrollIndicator /></button>
        </div>
      </div>
    </section>
  );
}

function ServiceDetails({ service, learnMoreLabel }: { service: HomeService; learnMoreLabel: string }) {
  return (
    <div className={styles.details}>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <SiteButton variant="pixel" className={styles.mobileLearn} href={service.href} icon={<ArrowIcon />}>{learnMoreLabel}</SiteButton>
    </div>
  );
}
