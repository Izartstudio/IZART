"use client";

import { useSiteCopy } from "@/components/site/site-copy-provider.client";
import { useState, type FormEvent } from "react";
import { ArtworkStrip } from "@/components/site/artwork-strip";
import { SiteButton } from "@/components/site/site-button";

export function CareerApplicationForm({ role, slug }: { role: string; slug: string }) {
  const { careers: copy, contact, footer } = useSiteCopy();
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    setPending(true);
    setStatus("");
    setFailed(false);
    try {
      const response = await fetch("/api/careers/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...fields, role, slug }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || copy.applicationError);
      form.reset();
      setStatus(copy.applicationSuccess);
    } catch (error) {
      setFailed(true);
      setStatus(error instanceof Error ? error.message : copy.applicationError);
    } finally {
      setPending(false);
    }
  }

  return <section id="apply" className="career-application" aria-label={`Apply for ${role}`}>
    <p className="career-application__intro">{copy.applicationIntroBeforeEmail} <a href={`mailto:${footer.email}`}>{footer.email}</a> {copy.applicationIntroAfterEmail}</p>
    <div className="career-application__card">
      <ArtworkStrip />
      <form className="career-application__panel" onSubmit={submit} aria-busy={pending}>
      <div className="career-application__fields">
        <label><span>{contact.namePlaceholder}</span><input name="name" autoComplete="name" required maxLength={150} /></label>
        <label><span>{contact.emailPlaceholder}</span><input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
        <label className="career-application__wide"><span>{contact.phonePlaceholder}</span><input name="phone" type="tel" autoComplete="tel" maxLength={50} /></label>
        <label className="career-application__wide"><span>{copy.applicationPortfolio}</span><input name="portfolio" type="url" required maxLength={2000} aria-label="Portfolio link (required)" /></label>
        <label className="career-application__wide career-application__note"><span>{copy.applicationMotivation}</span><textarea name="motivation" required maxLength={5000} /></label>
      </div>
      <label className="contact-form__honeypot" aria-hidden="true">Company<input name="company" tabIndex={-1} autoComplete="off" /></label>
      <SiteButton as="button" className="career-application__submit" type="submit" disabled={pending}>

        {pending ? copy.applicationSubmitting : copy.applicationSubmit}
      </SiteButton>
      <p className={`career-application__status${failed ? " is-error" : ""}`} role="status" aria-live="polite">{status}</p>
    </form>
    </div>
  </section>;
}
