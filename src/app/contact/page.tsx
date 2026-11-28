import { ContactForm } from "@/components/home/contact-form.client";
import { SiteFooter } from "@/components/site/site-footer";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata("/contact", {
  title: "Contact Us | Izart Studio",
  description: "Tell Izart Studio what you’re building. Share your brief for branding, design, or development.",
});

export default function ContactPage() {
  return <>
    <main id="main"><ContactForm standalone /></main>
    <SiteFooter />
  </>;
}
