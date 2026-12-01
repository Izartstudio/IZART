import Link from "next/link";
import { useId } from "react";
import styles from "./services-offerings.module.css";

type Offering = { title: string; description?: string; href: string };

export function ServicesOfferings({ heading = "Services", introduction, offerings }: {
  heading?: string;
  introduction: string;
  offerings: Offering[];
}) {
  const headingId = useId();

  return <section className={styles.section} aria-labelledby={headingId}>
    <header className={styles.intro}>
      <h2 id={headingId} className="section-selection">
        <span className="section-selection__text">{heading}</span>
        {["top", "right", "bottom", "left"].map(edge => <i key={edge} className={`selection-border selection-border--${edge}`} aria-hidden="true" />)}
      </h2>
      <p>{introduction}</p>
    </header>
    <ol className={styles.list}>
      {offerings.map(({ title, description, href }, index) => <li key={href}>
        <Link href={href} className={styles.row}>
          <span className={styles.number} aria-hidden="true">[{String(index + 1).padStart(2, "0")}]</span>
          <span className={styles.title}>{title}</span>
          {description && <span className={styles.description}>{description}</span>}
        </Link>
      </li>)}
    </ol>
  </section>;
}
