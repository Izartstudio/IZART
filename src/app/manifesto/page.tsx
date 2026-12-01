import { getSiteCopy } from "@/sanity/site-copy";
import Image from "next/image";
import { ContactForm } from "@/components/home/contact-form.client";
import { SiteFooter } from "@/components/site/site-footer";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbData, pageMetadata } from "@/lib/seo";
import content from "@/content/manifesto.json";
import { ManifestoFaqItem } from "./manifesto-faq-item.client";
import styles from "./manifesto.module.css";

export const metadata = pageMetadata("/manifesto", {
  title: "Our Manifesto | Izart Studio",
  description: "Discover Izart Studio’s approach to strategy, design, digital systems, and long-term brand custodianship.",
});

export default async function ManifestoPage() {
  const { manifesto: copy } = await getSiteCopy();
  const entries: Record<string, string> = copy;
  return <>
    <main id="main" className={styles.page}>
      <JsonLd data={breadcrumbData([{ name: "Home", path: "/" }, { name: "Manifesto", path: "/manifesto" }])} />
      <article className={styles.column}>
        <header className={styles.heading}>
          <h1>{copy.heading}</h1>
          <Image src="/assets/manifesto/izart-wordmark.svg" alt="Izart Studio" width={195} height={36} unoptimized />
        </header>
        <div className={styles.body}>
          {content.paragraphs.map((paragraph, index) => <p key={index}>{entries[`paragraph${index + 1}`] || paragraph}</p>)}
        </div>
        <section className={styles.faq} aria-labelledby="manifesto-faq-title">
          <h2 id="manifesto-faq-title">{copy.faqHeading}</h2>
          <div className={styles.questions}>
            {content.faq.map((item, index) => <ManifestoFaqItem key={item.question}
              question={entries[`question${index + 1}`] || item.question}
              paragraphs={item.paragraphs.map((paragraph, part) => entries[`answer${index + 1}Paragraph${part + 1}`] || paragraph)} />)}
          </div>
        </section>
      </article>
      <ContactForm />
    </main>
    <SiteFooter />
  </>;
}
