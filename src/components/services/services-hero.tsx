import { PerspectiveImageFan } from "./perspective-image-fan";
import type { ServicesHeroImage } from "@/sanity/services";
import { ArtworkStrip } from "@/components/site/artwork-strip";
import styles from "./services-hero.module.css";

const defaultArtwork: ServicesHeroImage[] = [
  { url: "/assets/services/hero/slot-1.webp", alt: "" },
  { url: "/assets/services/hero/slot-3.webp", alt: "" },
  { url: "/assets/services/hero/soak-reference.webp", alt: "" },
  { url: "/assets/services/hero/slot-4.webp", alt: "" },
  { url: "/assets/services/hero/slot-0.webp", alt: "" },
];

const childArtwork: ServicesHeroImage[] = Array.from({ length: 9 }, (_, index) => ({
  url: `/assets/services/hero/child-${index + 1}.webp`,
  alt: "",
}));

const industryArtwork: ServicesHeroImage[] = Array.from({ length: 7 }, (_, index) => ({
  url: `/assets/services/hero/slot-${index}.webp`,
  alt: "",
}));

export function ServicesHero({ images, title, description, subpage = false, industry = false }: {
  images?: ServicesHeroImage[];
  subpage?: boolean;
  industry?: boolean;
  title: string;
  description?: string;
}) {
  return <section className={industry ? `${styles.hero} ${styles.industry}` : subpage ? `${styles.hero} ${styles.child}` : styles.hero} aria-labelledby="services-hero-title">
    <div className={styles.copy} data-site-depth-copy>
      <h1 id="services-hero-title">{title}</h1>
      {description && <p>{description}</p>}
    </div>
    <div className={styles.gallery}>
      <PerspectiveImageFan images={images ?? (industry ? industryArtwork : subpage ? childArtwork : defaultArtwork)}
        layout={industry ? "industry" : subpage ? "child" : "stepped"}
        artworkStrip={subpage ? undefined : <ArtworkStrip />}
        bottomArtworkStrip={industry ? <ArtworkStrip edge="bottom" /> : undefined} />
    </div>
  </section>;
}
