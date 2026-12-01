"use client";

import { useSiteCopy } from "@/components/site/site-copy-provider.client";
import { useState } from "react";

export function ProcessFaq({ entries }: { entries?: { question: string; answer: string }[] }) {
  const { services: copy } = useSiteCopy();
  const items = entries ?? [
    { question: copy.defaultFaqQuestion1, answer: copy.defaultFaqAnswer1 },
    { question: copy.defaultFaqQuestion2, answer: copy.defaultFaqAnswer2 },
    { question: copy.defaultFaqQuestion3, answer: copy.defaultFaqAnswer3 },
    { question: copy.defaultFaqQuestion4, answer: copy.defaultFaqAnswer4 },
    { question: copy.defaultFaqQuestion5, answer: copy.defaultFaqAnswer5 },
  ];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return <section className="process-faq" aria-labelledby="process-faq-title">
    <h2 id="process-faq-title" className="process-faq__heading" style={{ whiteSpace: "pre-line" }}>{copy.faqHeading}</h2>
    <div className="process-faq__items">
      {items.map((item, index) => {
        const open = openIndex === index;
        const answerId = `process-faq-answer-${index}`;
        return <div className="process-faq__item" key={item.question}>
          <h3>
            <button type="button" aria-expanded={open} aria-controls={answerId} onClick={() => setOpenIndex(open ? null : index)}>
              <span>{item.question}</span><span className="process-faq__indicator" aria-hidden="true">[ {open ? "−" : "+"} ]</span>
            </button>
          </h3>
          <div id={answerId} className="faq-answer" aria-hidden={!open} inert={!open}>
            <div className="faq-answer__inner">
              <p>{item.answer.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) =>
                partIndex % 2 === 1 ? <strong key={partIndex}>{part.slice(2, -2)}</strong> : part,
              )}</p>
            </div>
          </div>
        </div>;
      })}
    </div>
  </section>;
}
