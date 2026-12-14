import { getCliClient } from "sanity/cli";
import { industryDirectory } from "../src/content/industry-directory";
import { getDefaultIndustryHeroBlobs, getDefaultIndustryHeroSettings } from "../src/content/industry-hero";
import { skincareContent } from "../src/content/industry-specialty";

const client = getCliClient({ apiVersion: "2026-09-17" }).withConfig({ useCdn: false, perspective: "raw" });

function hexColor(color: string) {
  const match = color.match(/^hsl\((\d+) 85% 48%\)$/);
  if (!match) return color;
  const hue = Number(match[1]);
  const channel = (offset: number) => {
    const k = (offset + hue / 30) % 12;
    return Math.round((.48 - .85 * .48 * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255)
      .toString(16).padStart(2, "0");
  };
  return `#${channel(0)}${channel(8)}${channel(4)}`;
}

async function main() {
  const existing = await client.fetch<Array<{ _id: string; specialty: string }>>(
    '*[_type == "industrySpecialty"]{_id,specialty}',
  );
  const transaction = client.transaction();
  const specialties = industryDirectory.flatMap(group => group.specialties);
  for (const { slug, title } of specialties) {
    const defaults = JSON.parse(JSON.stringify({
      ...getDefaultIndustryHeroSettings(title),
      heroTitle: slug === "skincare-cosmetics" ? skincareContent.heroTitle : title,
      heroDescription: `We build distinctive brands for ${title.toLowerCase()}. From the first impression to every interaction.`,
      heroBlobs: getDefaultIndustryHeroBlobs(slug).map(blob => ({ ...blob, _type: "object", color: hexColor(blob.color) })),
    }));
    const documents = existing.filter(document => document.specialty === slug);
    if (documents.length) {
      for (const document of documents) transaction.patch(document._id, patch => patch.setIfMissing(defaults));
    } else {
      transaction.createIfNotExists({
        _id: `industry-specialty-${slug}`, _type: "industrySpecialty", specialty: slug, ...defaults,
      });
    }
  }
  await transaction.commit();
  console.log(`Hero content is ready for ${specialties.length} industry pages. Existing values were preserved, including drafts.`);
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
