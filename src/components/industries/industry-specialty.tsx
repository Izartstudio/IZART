import { getSiteCopy } from "@/sanity/site-copy";
import { Fragment } from "react";
import { ArrowIcon, SiteButton } from "@/components/site/site-button";
import type { IndustrySpecialtyContent } from "@/content/industry-specialty";
import { IndustryFindings } from "./industry-findings.client";
import styles from "./industry-specialty.module.css";

function SectionLabel({ id, title }: { id: string; title: string }) {
  return <h2 id={id} className="section-selection">
    <span className="section-selection__text">{title}</span>
    {["top", "right", "bottom", "left"].map(edge => <i key={edge} className={`selection-border selection-border--${edge}`} aria-hidden="true" />)}
  </h2>;
}

function Highlights({ text }: { text: string }) {
  return text.split("\n").map((line, index) => <Fragment key={index}>
    {index > 0 && <br />}
    {line.split(/(\*\*[^*]+\*\*)/g).map((piece, part) => piece.startsWith("**") && piece.endsWith("**")
      ? <strong key={part}>{piece.slice(2, -2)}</strong> : piece)}
  </Fragment>);
}

export async function IndustrySpecialtySections({ content }: { content: IndustrySpecialtyContent }) {
  const { industries: copy } = await getSiteCopy();
  const { problem, findings = {} } = content;
  return <>
    <section className={`${styles.section} ${styles.problem}`} aria-labelledby="industry-problem-title">
      <SectionLabel id="industry-problem-title" title={problem?.heading || copy.problemHeading} />
      {problem?.statement && <p className={styles.statement}><Highlights text={problem.statement} /></p>}
      <SiteButton className={styles.contact} href="#Get-Quote" icon={<ArrowIcon />}>{problem?.actionLabel || copy.contactAction}</SiteButton>
      {Boolean(problem?.points?.length) && <ol className={styles.points}>
        {problem?.points?.map((point, index) => <li key={index}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <h3>{point.title}</h3>
          <p>{point.description}</p>
        </li>)}
      </ol>}
    </section>
    <IndustryFindings content={findings} label={<SectionLabel id="industry-findings-title" title={findings?.heading || copy.findingsHeading} />}
      takeaway={findings?.takeaway ? <Highlights text={findings.takeaway} /> : undefined} />
  </>;
}
