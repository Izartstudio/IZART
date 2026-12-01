"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import type { IndustryDirectoryContent } from "@/content/industry-directory";
import { ArtworkStrip } from "@/components/site/artwork-strip";
import styles from "./industry-directory.module.css";

export function IndustryDirectory({ content }: { content: IndustryDirectoryContent }) {
  const { groups } = content;
  const navigatorRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const destination = useRef<{ top: number; reached: boolean } | null>(null);
  const featured = groups[active]?.artwork?.url ? active : groups.findIndex(group => group.artwork?.url);
  const preview = groups[featured];

  function navigate(index: number) {
    if (window.matchMedia("(max-width: 767px)").matches) {
      if (!groups[index]) return;
      setActive(index);
      const tabs = navigatorRef.current;
      const tab = tabs?.children[index] as HTMLElement | undefined;
      if (tabs && tab) {
        const offset = tab.getBoundingClientRect().left - tabs.getBoundingClientRect().left;
        if (offset < 0 || offset + tab.offsetWidth > tabs.clientWidth) {
          tabs.scrollTo({ left: tabs.scrollLeft + offset });
        }
      }
      return;
    }
    const list = listRef.current;
    const group = list?.children[index] as HTMLElement | undefined;
    if (!list || !group) return;
    const top = Math.min(group.offsetTop, list.scrollHeight - list.clientHeight);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    destination.current = { top, reached: !smooth || Math.abs(top - list.scrollTop) <= 2 };
    setActive(index);
    list.scrollTo({
      top,
      behavior: smooth ? "smooth" : "instant",
    });
  }

  function releaseDestination() {
    destination.current = null;
  }

  function selectVisibleGroup() {
    const list = listRef.current;
    if (!list || window.matchMedia("(max-width: 767px)").matches) return;
    const target = destination.current;
    if (target) {
      if (Math.abs(list.scrollTop - target.top) <= 2) {
        target.reached = true;
        return;
      }
      if (!target.reached) return;
      releaseDestination();
    }
    const end = list.scrollHeight - list.clientHeight;
    if (end > 2 && list.scrollTop >= end - 2) {
      setActive(list.children.length - 1);
      return;
    }
    const readingOffset = list.clientHeight * .25;
    const penultimate = list.children[list.children.length - 2] as HTMLElement | undefined;
    // Give the second-last category time to become active before the scroll reaches its end.
    const endRange = list.clientHeight * .5;
    const endProgress = Math.max(0, 1 - (end - list.scrollTop) / endRange);
    const endOffset = penultimate ? Math.max(0, penultimate.offsetTop + 48 - end - readingOffset) : 0;
    const readingLine = list.scrollTop + readingOffset + endOffset * endProgress;
    const selected = Array.from(list.children).findLastIndex(group => (group as HTMLElement).offsetTop <= readingLine);
    setActive(Math.max(0, selected));
  }

  return <section id="industry-directory" className={styles.section} aria-labelledby="industry-directory-title">
    <h2 id="industry-directory-title" className={`section-selection ${styles.label}`}>
      <span className="section-selection__text">{content.heading}</span>
      {["top", "right", "bottom", "left"].map(edge => <i key={edge} className={`selection-border selection-border--${edge}`} aria-hidden="true" />)}
    </h2>
    <p className={styles.intro}>{content.intro}</p>

    <nav ref={navigatorRef} className={styles.navigator} aria-label="Industry groups">
      {groups.map(({ title, slug }, index) => <button key={slug} type="button" aria-controls={`directory-${slug}`}
        aria-current={index === active ? "true" : undefined} onClick={() => navigate(index)}>{title}</button>)}
    </nav>
    <div className={styles.scroller}>
      <div ref={listRef} className={styles.groups} role="region" aria-label="Industry specialties" tabIndex={0} onScroll={selectVisibleGroup}
        onScrollEnd={() => {
          if (destination.current) destination.current.reached = true;
          selectVisibleGroup();
        }}
        onWheel={releaseDestination} onTouchStart={releaseDestination} onPointerDown={releaseDestination} onKeyDown={releaseDestination} onFocus={releaseDestination}>
        {groups.map(({ title, slug, specialties }, index) => <section className={styles.group} data-active={index === active} key={slug} id={`directory-${slug}`}>
          <h3><span data-active={index === active}>{String(index + 1).padStart(2, "0")}</span>{title}</h3>
          <ul>
            {specialties.map(item => <li key={item.slug}><Link href={`/industries/${item.slug}`}>{item.title} <span aria-hidden="true">→</span></Link></li>)}
          </ul>
        </section>)}
      </div>
    </div>
    {preview?.artwork?.url && <figure className={styles.preview}>
      <div className={styles.frame}>
        <ArtworkStrip />
        <span className={styles.frameNumber} aria-hidden="true">{String(featured + 1).padStart(2, "0")}</span>
        <div className={styles.artwork}>
          <Image src={preview.artwork.url} fill
            sizes="(max-width: 767px) 90vw, (max-width: 1050px) 40vw, 34vw" alt={preview.artwork.alt || ""} />
        </div>
        <ArtworkStrip edge="bottom" />
      </div>
      <figcaption>
        <strong>{preview.caption || preview.title}</strong>
        {preview.description && <p>{preview.description}</p>}
      </figcaption>
    </figure>}
    {groups.length > 1 && <div className={styles.controls}>
      <button type="button" aria-label="Previous industry" onClick={() => navigate((active - 1 + groups.length) % groups.length)}>←</button>
      <button type="button" aria-label="Next industry" onClick={() => navigate((active + 1) % groups.length)}>→</button>
    </div>}
  </section>;
}
