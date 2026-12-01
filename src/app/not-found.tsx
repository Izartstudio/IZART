import { getSiteCopy } from "@/sanity/site-copy";
import { HomeLink } from "@/components/site/home-link.client";
export default async function NotFound() { const { utility } = await getSiteCopy(); return <main id="main" className="utility-page"><h1>{utility.notFound}</h1><HomeLink>{utility.returnHome}</HomeLink></main>; }
