"use client";

import { useSiteCopy } from "@/components/site/site-copy-provider.client";
import { useEffect, useId, useRef, type ReactNode } from "react";
import type { IndustrySpecialtyContent } from "@/content/industry-specialty";
import styles from "./industry-specialty.module.css";

const columns = 33;
const rows = 5;
const cells = Array.from({ length: columns * rows }, (_, index) => {
  const x = Math.floor(index / rows);
  const y = index % rows;
  const variation = (x * 47 + y * 71 + x * y * 13) % 101;
  return {
    x,
    path: `M${x * 13} ${y * 13}h11v11h-11z`,
    order: x + variation / 18 + (variation < 8 ? 12 : 0),
  };
});
const rankedCells = [...cells].sort((a, b) => a.order - b.order);
const gridPath = cells.map(cell => cell.path).join(" ");

function FindingsGraph({ value }: { value: number }) {
  const gradientId = useId();
  const filled = rankedCells.slice(0, Math.round(cells.length * value / 100));
  const width = Math.max(1, ...filled.map(cell => cell.x + 1)) * 13;

  return <svg className={styles.graph} viewBox="0 0 429 65" aria-hidden="true">
    <defs>
      <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x2={width}>
        <stop stopColor="#11371d" />
        <stop offset="1" stopColor="#30ec56" />
      </linearGradient>
    </defs>
    <path d={gridPath} fill="#111" />
    <path className={styles.graphFill} d={filled.map(cell => cell.path).join(" ")} fill={`url(#${gradientId})`} />
  </svg>;
}

export function IndustryFindings({ content, label, takeaway }: {
  content: NonNullable<IndustrySpecialtyContent["findings"]>;
  label: ReactNode;
  takeaway?: ReactNode;
}) {
  const { industries } = useSiteCopy();
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Keep server-rendered values visible if JS arrives after this section is already in view.
    const bounds = section.getBoundingClientRect();
    if (bounds.top < window.innerHeight && bounds.bottom > 0) return;
    section.dataset.fill = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.fill = "visible";
      observer.disconnect();
    });
    observer.observe(section);
    return () => { observer.disconnect(); delete section.dataset.fill; };
  }, []);

  return <section ref={sectionRef} className={`${styles.section} ${styles.findings}`} aria-labelledby="industry-findings-title">
    <div className={styles.findingsIntro}>
      {label}
      {content.title && <h3>{content.title}</h3>}
      {content.intro && <p>{content.intro}</p>}
    </div>
    <div className={styles.research}>
      {content.metrics?.map((metric, index) => {
        const value = Math.min(100, Math.max(0, metric.value));
        return <div className={styles.metric} key={index}>
          <FindingsGraph value={value} />
          <p><strong>{value}%</strong>{metric.description}</p>
        </div>;
      })}
      {(takeaway || content.source) && <div className={styles.takeaway}>
        {takeaway && <p>{takeaway}</p>}
        {content.source && <small>{industries.findingsSource}: {content.source}</small>}
      </div>}
    </div>
  </section>;
}
