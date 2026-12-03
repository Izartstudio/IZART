"use client";

import { useSiteCopy } from "@/components/site/site-copy-provider.client";
import { getSharedFaq } from "@/content/site-copy";
import { FaqSection } from "@/components/site/faq-section.client";

export function ProcessFaq() {
  const { services: copy } = useSiteCopy();
  return <FaqSection heading={copy.faqHeading} items={getSharedFaq(copy)} />;
}
