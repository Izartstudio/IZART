import type { CSSProperties } from "react";
import { getDefaultIndustryHeroSettings, type IndustryHeroSettings, type IndustryHeroBlob } from "@/content/industry-hero";
import styles from "./industry-hero.module.css";

export function IndustryHero({ title, industryLabel = title, description, blobs, settings }: {
  title: string;
  industryLabel?: string;
  description?: string;
  blobs: IndustryHeroBlob[];
  settings?: IndustryHeroSettings;
}) {
  const copy = {
    ...getDefaultIndustryHeroSettings(industryLabel),
    ...Object.fromEntries(Object.entries(settings ?? {}).filter(([, value]) => value != null)),
  };
  const heading = copy.heroIndustryLabel || industryLabel;
  return <section className={styles.hero} aria-labelledby="industry-hero-title">
    <div className={styles.background} data-animated={copy.heroAnimateBlobs} aria-hidden="true">
      {blobs.map((blob, index) => <span key={blob._key ?? index} className={styles.blob} style={{
        "--blob-color": blob.color,
        "--blob-x": `${blob.x}cqw`,
        "--blob-y": `${blob.y}cqh`,
        "--blob-travel-x": `${blob.endX - blob.x}cqw`,
        "--blob-travel-y": `${blob.endY - blob.y}cqh`,
        "--blob-size": `${blob.size}cqmax`,
        "--blob-stretch": blob.stretch ?? (.55 + (index % 3) * .09),
        "--blob-angle": `${blob.rotation ?? (index % 2 ? -25 : 30)}deg`,
        "--blob-blur": `${blob.blur / 16}rem`,
        "--blob-opacity": blob.opacity,
        "--blob-duration": `${blob.duration}s`,
        "--blob-delay": `${blob.delay ?? -blob.duration * (.2 + index * .12)}s`,
      } as CSSProperties} />)}
    </div>
    {copy.heroShowGrid && <div className={styles.grid} aria-hidden="true" />}
    {copy.heroShowFrame && <div className={styles.frame} aria-hidden="true">
      <svg viewBox="0 0 1440 800" preserveAspectRatio="none" fill="none">
        <path className={styles.rails} d="M30 34V232M1410 34V232M30 568V766M1410 568V766" />
        <path className={styles.hatches} d="M360 18L373 5M383 18L396 5M406 18L419 5M1021 5L1034 18M1044 5L1057 18M1067 5L1080 18M360 795L373 782M383 795L396 782M406 795L419 782M1021 782L1034 795M1044 782L1057 795M1067 782L1080 795" />
      </svg>
      <span className={styles.corner} data-corner="tl">+</span>
      <span className={styles.corner} data-corner="tr">+</span>
      <span className={styles.corner} data-corner="bl">+</span>
      <span className={styles.corner} data-corner="br">+</span>
    </div>}
    <div className={styles.editorial}>
      <p className={styles.index}>{copy.heroIndex}</p>
      <p className={styles.discipline}>{copy.heroDiscipline}</p>
      <p className={styles.specialty}>{title}</p>
      <p className={styles.services}>{copy.heroServices}</p>
      <p className={styles.description}>{description || `We build distinctive brands for ${heading.toLowerCase()}. From the first impression to every interaction.`}</p>
      <span className={styles.scroll}>{copy.heroScrollLabel} <span aria-hidden="true">↓</span></span>
    </div>
    <h1 id="industry-hero-title" className={styles.title} style={{ "--title-width": Array.from(heading.toUpperCase()).reduce((width, letter) => width + ("MW".includes(letter) ? 1 : "ILJ &.,'-".includes(letter) ? .4 : .75), 0) } as CSSProperties}>{heading}</h1>
  </section>;
}
