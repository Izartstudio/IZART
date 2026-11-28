import { defineArrayMember, defineField, defineType } from "sanity";

import { homeHeroOpeningSlots, homeHeroRatios } from "../../content/home-hero-artwork";

const artwork = (requireRatio = false) => defineArrayMember({
  type: "image",
  initialValue: { ratio: "original" },
  fields: [defineField({
    name: "ratio",
    title: "Upload aspect ratio",
    type: "string",
    description: "Original ratio preserves the uploaded proportions. For a preset, upload a file exported at that ratio.",
    options: { list: [
      { title: "Original ratio", value: "original" },
      ...Object.keys(homeHeroRatios).map(value => ({ title: value, value })),
    ] },
    validation: rule => rule.custom((value, context) => {
      const parent = context.parent as { asset?: { _ref?: string } } | undefined;
      if (!parent?.asset?._ref) return true;
      // Preserve existing scene images saved before the ratio control was added.
      if (value === "original" || (!requireRatio && !value)) return true;
      if (!value || !Object.hasOwn(homeHeroRatios, value)) return "Choose an upload aspect ratio.";
      const actual = parent.asset._ref.match(/-(\d+)x(\d+)-[^-]+$/);
      if (!actual) return "Could not determine the uploaded image dimensions.";
      const [, width, height] = actual;
      const [targetWidth, targetHeight] = value.split(":").map(Number);
      return Number(width) * targetHeight === Number(height) * targetWidth
        || `This file is ${width} × ${height} px. Upload a file exported at ${value}.`;
    }),
  })],
});

export const homepageHero = defineType({
  name: "homepageHero",
  title: "Homepage Hero",
  type: "document",
  fields: [
    defineField({
      name: "openingImages",
      title: "Opening view artwork",
      type: "array",
      description: "Drag to order the opening composition. Up to 15 cards are placed near the starting angle. Visible cards vary by screen.",
      of: [artwork(true)],
      validation: rule => rule.max(homeHeroOpeningSlots),
    }),
    defineField({
      name: "images",
      title: "Scene artwork",
      type: "array",
      description: "Artwork for the rest of the scene. If opening slots are empty, the first images here fill them.",
      of: [artwork()],
      validation: rule => rule.required().min(1),
    }),
  ],
  preview: { prepare: () => ({ title: "Homepage Hero" }) },
});
