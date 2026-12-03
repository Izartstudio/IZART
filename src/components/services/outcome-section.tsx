import { SectionLabel } from "@/components/site/section-label";
import { defaultSiteCopy } from "@/content/site-copy";
import { getSiteCopy } from "@/sanity/site-copy";
import { getOutcomeStats } from "@/sanity/outcome-stats";
import { OutcomeStats } from "./outcome-stats.client";

export type ServiceOutcome = { summary?: string; benefit?: string; why?: string; takeawayHeading?: string };

export async function OutcomeSection({ content = {}, showStats = true }: { content?: ServiceOutcome; showStats?: boolean }) {
  const { services: copy } = await getSiteCopy();
  return <section className="outcome-section" aria-labelledby="outcome-title">
    {showStats && <OutcomeStats stats={await getOutcomeStats()} />}
    <div className="outcome-section__body">
      <SectionLabel id="outcome-title" title={defaultSiteCopy.services.outcomeHeading} />
      <div className="outcome-section__copy">
        <p>{content.summary || copy.outcomeSummary}</p>
        <p>{content.benefit || copy.outcomeBenefit}</p>
        <div className="outcome-section__takeaway">
          <h3>{content.takeawayHeading || copy.outcomeTakeawayHeading}</h3>
          <p>{content.why || copy.outcomeTakeaway}</p>
        </div>
      </div>
    </div>
  </section>;
}
