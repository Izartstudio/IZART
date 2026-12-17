import { getSiteCopy } from "@/sanity/site-copy";
import { SiteCopyProvider } from "@/components/site/site-copy-provider.client";
import { getMenuProject } from "@/sanity/projects";
import type { Metadata } from "next";
import { SiteNavigation } from "@/components/site/site-navigation";
import { PageTransition } from "@/components/site/page-transition.client";
import { SiteMotion } from "@/components/site/site-motion.client";
import { LocalWebVitals } from "@/components/site/local-web-vitals.client";
import { site } from "@/lib/site";
import "./globals.css";
import "lenis/dist/lenis.css";
export const metadata: Metadata = {
  metadataBase: site.url,
  title: { default: site.name, template: `%s | ${site.name}` },
  description: "Izart Studio — branding, visual identity, and website design.",
  robots: { index: site.indexable, follow: true, googleBot: { index: site.indexable, follow: true, 'max-image-preview': 'large' } },
  openGraph: { siteName: site.name, type: 'website', locale: 'en_IN', images: [{ url: '/assets/site/open-menu-project.png', alt: 'Izart Studio' }] },
  twitter: { card: 'summary_large_image', images: ['/assets/site/open-menu-project.png'] },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION, other: process.env.BING_SITE_VERIFICATION ? { 'msvalidate.01': process.env.BING_SITE_VERIFICATION } : {} },
};
export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [project, copy] = await Promise.all([getMenuProject(), getSiteCopy()]);
  return <html lang="en"><body><SiteCopyProvider copy={{ home: copy.home, services: copy.services, contact: copy.contact, careers: copy.careers, navigation: copy.navigation, footer: copy.footer, blog: copy.blog, whyUs: copy.whyUs, process: copy.process, portfolio: copy.portfolio, industries: copy.industries }}>
    <a className="skip-link" href="#main">{copy.utility.skipLink}</a>
    <SiteNavigation project={project} />
    {children}
    <PageTransition />
    <SiteMotion />
    <LocalWebVitals />
  </SiteCopyProvider></body></html>;
}
