"use client";

import { useId, useState } from "react";
import styles from "./manifesto.module.css";

export function ManifestoFaqItem({ question, paragraphs }: { question: string; paragraphs: string[] }) {
  const [open, setOpen] = useState(false);
  const answerId = useId();

  return <div className={styles.question}>
    <h3><button type="button" aria-expanded={open} aria-controls={answerId} onClick={() => setOpen(!open)}>
      <span>{question}</span><span className={styles.indicator} aria-hidden="true">[ {open ? "−" : "+"} ]</span>
    </button></h3>
    <div id={answerId} className="faq-answer" aria-hidden={!open} inert={!open}>
      <div className="faq-answer__inner">
        <div className={styles.answer}>{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      </div>
    </div>
  </div>;
}
