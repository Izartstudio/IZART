import { getSharedFaq } from "@/content/site-copy";
import { getSiteCopy } from "@/sanity/site-copy";
import Image from "next/image";
import { ContactForm } from "@/components/home/contact-form.client";
import { SiteFooter } from "@/components/site/site-footer";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbData, pageMetadata } from "@/lib/seo";
import content from "@/content/manifesto.json";
import { FaqSection } from "@/components/site/faq-section.client";
import styles from "./manifesto.module.css";

export const metadata = pageMetadata("/manifesto", {
  title: "Our Manifesto | Izart Studio",
  description: "Discover Izart Studio’s approach to strategy, design, digital systems, and long-term brand custodianship.",
});

export default async function ManifestoPage() {
  const { manifesto: copy, services } = await getSiteCopy();
  const entries: Record<string, string> = copy;
  return <>
    <main id="main" className={styles.page}>
      <JsonLd data={breadcrumbData([{ name: "Home", path: "/" }, { name: "Manifesto", path: "/manifesto" }])} />
      <article className={styles.column}>
        <header className={styles.heading}>
          <h1>{copy.heading}</h1>
          <Image src="/assets/manifesto/izart-wordmark.svg" alt="Izart Studio" width={195} height={36} unoptimized />
        </header>
        <div className={styles.body} data-site-depth-copy>
          {content.paragraphs.map((paragraph, index) => <p key={index}>{entries[`paragraph${index + 1}`] || paragraph}</p>)}
        </div>
        <FaqSection id="manifesto-faq-title" embedded heading={copy.faqHeading} items={getSharedFaq(services)} />
      </article>
      <ContactForm />
    </main>
    <SiteFooter />
  </>;
}
