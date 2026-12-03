"use client";

import { useId, useState } from "react";

import { FaqAnswer } from "@/components/site/faq-answer";

type FaqSectionProps = {
  heading: string;
  items: { question: string; answer: string }[];
  id?: string;
  embedded?: boolean;
};

export function FaqSection({ heading, items, id, embedded = false }: FaqSectionProps) {
  const instanceId = useId();
  const headingId = `${instanceId}-title`;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return <section id={id} className={`process-faq${embedded ? " process-faq--embedded" : ""}`} aria-labelledby={headingId}>
    <h2 id={headingId} className="process-faq__heading" style={{ whiteSpace: "pre-line" }}>{heading}</h2>
    <div className="process-faq__items">
      {items.map((item, index) => {
        const open = openIndex === index;
        const answerId = `${instanceId}-answer-${index}`;
        return <div className="process-faq__item" key={item.question}>
          <h3>
            <button type="button" aria-expanded={open} aria-controls={answerId} onClick={() => setOpenIndex(open ? null : index)}>
              <span>{item.question}</span><span className="process-faq__indicator" aria-hidden="true">[ {open ? "−" : "+"} ]</span>
            </button>
          </h3>
          <div id={answerId} className="faq-answer" aria-hidden={!open} inert={!open}>
            <div className="faq-answer__inner">
              <p><FaqAnswer text={item.answer} /></p>
            </div>
          </div>
        </div>;
      })}
    </div>
  </section>;
}
