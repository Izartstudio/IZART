"use client";

import { useSiteCopy } from "@/components/site/site-copy-provider.client";
import { useEffect, useRef } from "react";
import styles from "./why-us.module.css";

type Reason = { title: string; description: string };

export function WhyUs({ content }: { content?: { heading?: string; intro?: string; reasons?: Reason[] } } = {}) {
  const { whyUs: copy } = useSiteCopy();
  const reasons = [
    { title: copy.firstTitle, description: copy.firstDescription },
    { title: copy.secondTitle, description: copy.secondDescription },
    { title: copy.thirdTitle, description: copy.thirdDescription },
  ];
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    section.dataset.reveal = "pending";
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      section.dataset.reveal = "visible";
      observer.disconnect();
    }, { threshold: .18 });
    observer.observe(section);
    return () => {
      observer.disconnect();
      delete section.dataset.reveal;
    };
  }, []);

  return <section ref={sectionRef} className={styles.section} aria-labelledby="industries-why-us">
    <h2 id="industries-why-us" className="section-selection">
      <span className="section-selection__text">{content?.heading || copy.heading}</span>
      {["top", "right", "bottom", "left"].map(edge => <i key={edge} className={`selection-border selection-border--${edge}`} aria-hidden="true" />)}
    </h2>
    <p className={styles.intro}>{content?.intro || copy.introduction}</p>
    <ol className={styles.reasons} role="list">
      {(content?.reasons?.length ? content.reasons : reasons).map((reason, index) => <li key={reason.title}>
        <h3>{reason.title}</h3>
        <p>{reason.description}</p>
        <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      </li>)}
    </ol>
  </section>;
}
