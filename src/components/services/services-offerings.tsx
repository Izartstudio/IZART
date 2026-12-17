import { SectionLabel } from "@/components/site/section-label";
import Link from "@/components/site/transition-link.client";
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
      <SectionLabel id={headingId} title={heading} />
      <p>{introduction}</p>
    </header>
    <ol className={styles.list}>
      {offerings.map(({ title, description, href }) => <li key={href}>
        <Link href={href} className={styles.row}>
          <span className={styles.title}>{title}</span>
          {description && <span className={styles.description}>{description}</span>}
        </Link>
      </li>)}
    </ol>
  </section>;
}
