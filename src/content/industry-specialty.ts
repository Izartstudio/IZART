import type { IndustryHeroBlob, IndustryHeroSettings } from "./industry-hero";
import type { ServicesHeroImage } from "@/sanity/services";

type Copy = { title: string; description: string };
export type IndustrySpecialtyContent = IndustryHeroSettings & {
  heroTitle?: string;
  heroActionLabel?: string;
  heroBlobs?: IndustryHeroBlob[];
  heroDescription?: string;
  heroImages?: ServicesHeroImage[];
  problem?: { heading?: string; statement?: string; actionLabel?: string; points?: Copy[] };
  findings?: { heading?: string; title?: string; intro?: string; metrics?: { value: number; description: string }[]; takeaway?: string; source?: string };
  outcome?: { summary?: string; benefit?: string; why?: string };
  whyUs?: { heading?: string; intro?: string; reasons?: Copy[] };
  faqs?: { question: string; answer: string }[];
};

export const skincareContent: IndustrySpecialtyContent = {
  heroTitle: "Skincare Branding & Cosmetic Packaging Design",
  problem: {
    statement: "Skincare has never had better **formulas**, or more brands that look exactly alike. We help skincare brands step out of the sea of pastel jars and borrowed claims,\n**→** and build an identity customers **trust before they ever try it.**",
    points: [
      { title: "A crowded, look-alike category", description: "Minimal jars, soft pastels and the same claims everywhere. When every brand borrows the same visual cues, customers can’t tell which one to trust, and they default to the one they already know." },
      { title: "Claims that no longer convince", description: "Actives, percentages and “dermatologist tested” badges are now standard. Without a clear brand story around them, they read as noise rather than proof, and price becomes the only thing left to compare." },
    ],
  },
  findings: {
    title: "Skincare is now bought on screens and labels before it is ever tried on skin.",
    intro: "Discovery has moved to the feed, customers read the back of the pack, and the packaging itself shapes the decision. The research tells its own story:",
    metrics: [
      { value: 80, description: "of Indian beauty shoppers discover beauty brands on social media." },
      { value: 60, description: "of daily skincare users almost always read the ingredient list before buying." },
      { value: 46, description: "of women say packaging sways their beauty purchases." },
    ],
    takeaway: "**72%** of facial skincare users think brands use ingredients to sell them products they don’t need. Claims alone no longer build trust. A clear, honest brand does.",
    source: "Mintel, UK Facial Skincare Ingredient and Format Trends, 2025",
  },
};

// Match the original seeded placeholders so they can stay in Sanity without appearing on the site.
export const seededIndustryFaqs = [
  { question: "What can Izart help us with?", answer: "We work across brand strategy, visual identity, packaging and digital design. The scope depends on where your brand is today and what you want to change." },
  { question: "Can you work with an existing brand?", answer: "Yes. We can build on an existing identity, clarify its direction or extend it across a new website, product range or campaign." },
  { question: "How do we get started?", answer: "Share your goals and timing through the contact form. We’ll discuss the brief and the next steps together." },
];
