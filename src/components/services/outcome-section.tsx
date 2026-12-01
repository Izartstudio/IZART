import { getSiteCopy } from "@/sanity/site-copy";
import { getOutcomeStats } from "@/sanity/outcome-stats";
import { OutcomeStats } from "./outcome-stats.client";

export type ServiceOutcome = { summary?: string; benefit?: string; why?: string };

export async function OutcomeSection({ content = {}, showStats = true }: { content?: ServiceOutcome; showStats?: boolean }) {
  const { services: copy } = await getSiteCopy();
  return <section className="outcome-section" aria-labelledby="outcome-title">
    {showStats && <OutcomeStats stats={await getOutcomeStats()} />}
    <div className="outcome-section__body">
      <h2 id="outcome-title" className="section-selection outcome-section__label">
        <span className="section-selection__text">{copy.outcomeHeading}</span>
        {["top", "right", "bottom", "left"].map(edge => <i key={edge} className={`selection-border selection-border--${edge}`} aria-hidden="true" />)}
      </h2>
      <div className="outcome-section__copy">
        <p>{content.summary || copy.outcomeSummary}</p>
        <p>{content.benefit || copy.outcomeBenefit}</p>
        <div className="outcome-section__takeaway">
          <h3>{copy.outcomeTakeawayHeading}</h3>
          <p>{content.why || copy.outcomeTakeaway}</p>
        </div>
      </div>
    </div>
  </section>;
}
