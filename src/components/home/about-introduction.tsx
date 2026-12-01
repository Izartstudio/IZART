import { getSiteCopy } from "@/sanity/site-copy";

export async function AboutIntroduction() {
  const { home } = await getSiteCopy();
  return <header className="about-stats__introduction">
    <h2 className="sr-only">{home.aboutHeading}</h2>
    <p className="about-stats__copy">{home.studioStatement}</p>
  </header>;
}
