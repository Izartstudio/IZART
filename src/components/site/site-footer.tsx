import { getSiteCopy } from "@/sanity/site-copy";
import Image from "next/image";
import Link from "@/components/site/transition-link.client";
import { SocialIcon } from "./social-icon";
import { FooterImageCycle } from "./footer-image-cycle.client";

const socialLinks = [
  ["Behance", "https://www.behance.net/izartstudio_", "be"],
  ["LinkedIn", "https://www.linkedin.com/company/izart-media", "in"],
  ["Instagram", "https://www.instagram.com/izart_studio/", "ig"],
  ["Pinterest", "https://in.pinterest.com/izartstudio/", "p"],
] as const;

function MarqueeGroup({ duplicate = false }: { duplicate?: boolean }) {
  return <div className="site-footer__marquee-group" aria-hidden={duplicate || undefined}>
    <Image className="site-footer__wordmark" src="/assets/footer/footer.svg" alt="" width={1440} height={181} unoptimized />
  </div>;
}

export async function SiteFooter() {
  const { footer } = await getSiteCopy();
  const cleanHeading = (heading: string) => heading.replace(/\s*[/–—-]?\s*0\d+\s*$/, "");
  const copy = {
    ...footer,
    studioHeading: cleanHeading(footer.studioHeading),
    exploreHeading: cleanHeading(footer.exploreHeading),
    discoverHeading: cleanHeading(footer.discoverHeading),
    connectHeading: cleanHeading(footer.connectHeading),
  };
  const exploreLinks = [
    [copy.work, "/projects"], [copy.authors, "/authors"],
    [copy.blog, "/blogs"], [copy.contact, "/contact"],
  ];
  const discoverLinks = [[copy.services, "/services"], [copy.industries, "/industries"]];
  return <footer className="site-footer">
    <div className="site-footer__top">
      <div className="site-footer__studio">
        <h2 className="site-footer__heading">{copy.studioHeading}</h2>
        <address className="site-footer__contact">
        <p className="site-footer__contact-line"><strong>M:</strong> <a href={`tel:${copy.phone.replace(/[^+\d]/g, "")}`}>{copy.phone}</a></p>
        <p className="site-footer__contact-line"><strong>E:</strong> <a href={`mailto:${copy.email}`}>{copy.email}</a></p>
        <p><strong>A:</strong> <span style={{ whiteSpace: "pre-line" }}>{copy.address.replace(/sector\s+d/gi, match => match.replace(/\s+/, "\u00a0"))}</span></p>
        </address>
      </div>

      <nav className="site-footer__links" aria-label={copy.exploreHeading}>
        <h2 className="site-footer__heading">{copy.exploreHeading}</h2>
        {exploreLinks.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
      </nav>

      <nav className="site-footer__links" aria-label={copy.discoverHeading}>
        <h2 className="site-footer__heading">{copy.discoverHeading}</h2>
        {discoverLinks.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
      </nav>

      <nav className="site-footer__social" aria-label={copy.connectHeading}>
        <h2 className="site-footer__heading">{copy.connectHeading}</h2>
        {socialLinks.map(([label, href, icon]) => <a href={href} key={label} target="_blank" rel="noreferrer">
          <i aria-hidden="true"><SocialIcon icon={icon} /></i><span>{label}</span>
        </a>)}
      </nav>
    </div>

    <div className="site-footer__marquee" aria-label="Izart Studio" tabIndex={0}>
      <div className="site-footer__marquee-track">
        <MarqueeGroup />
        <MarqueeGroup duplicate />
      </div>
      <FooterImageCycle />
    </div>

    <div className="site-footer__legal">
      <p>{copy.legal}</p>
      <nav aria-label="Legal information">
        <Link href="/privacy-policy">{copy.privacy}</Link>
        <Link href="/terms">{copy.terms}</Link>
      </nav>
    </div>
  </footer>;
}
