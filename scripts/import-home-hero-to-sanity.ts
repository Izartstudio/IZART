import { createReadStream } from "node:fs";
import path from "node:path";
import { getCliClient } from "sanity/cli";
import { heroImages } from "../src/content/hero-images";

const client = getCliClient({ apiVersion: "2026-09-17" }).withConfig({ useCdn: false });
const documentId = "homepage-hero";

async function main() {
  const existing = await client.fetch<number>('count(*[_id in [$published, $draft]])', {
    published: documentId,
    draft: `drafts.${documentId}`,
  });
  if (existing) {
    console.log("Homepage Hero already exists. Existing artwork was preserved.");
    return;
  }

  const projectAssets = await client.fetch<string[]>(
    '*[_type == "project" && featuredOnHomepage == true && coalesce(showInProjects, true) && !(slug.current in ["wg1", "project3"])] | order(coalesce(homepageOrder,listingOrder,999), name)[0...6]{"assetId":coalesce(homepageImage.asset._ref, listingImage.asset._ref, media[_type == "imagePanel"][0].image.asset._ref)}.assetId',
  );
  const assets = [...projectAssets.filter(Boolean)];
  for (const source of heroImages) {
    const asset = await client.assets.upload("image", createReadStream(path.join("public", source)), {
      filename: path.basename(source),
    });
    assets.push(asset._id);
  }

  const images = [...new Set(assets)].map((id, index) => ({
    _type: "image",
    _key: `hero-${index + 1}`,
    asset: { _type: "reference", _ref: id },
  }));
  const document = await client.createIfNotExists({ _id: documentId, _type: "homepageHero", images });
  console.log(`Homepage Hero contains ${document.images.length} Sanity artwork references.`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
