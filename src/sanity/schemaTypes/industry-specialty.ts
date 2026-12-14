import { defineArrayMember, defineField, defineType } from "sanity";

const text = (name: string, title: string) => defineField({ name, title, type: "text", rows: 3 });
const string = (name: string, title: string) => defineField({ name, title, type: "string" });
const copyItems = (name: string, title: string) => defineField({
  name, title, type: "array",
  of: [defineArrayMember({ type: "object", fields: [string("title", "Title"), text("description", "Description")] })],
});
const highlighted = (name: string, title: string) => defineField({
  name, title, type: "text", rows: 4, description: "Wrap text in **double asterisks** to emphasize it.",
});

export const industrySpecialty = defineType({
  name: "industrySpecialty", title: "Industry Specialty Pages", type: "document",
  fieldsets: [{ name: "hero", title: "Hero", options: { collapsible: true, collapsed: false } }],
  fields: [
    defineField({
      name: "specialty", title: "Specialty URL slug", type: "string",
      description: "Use the same URL segment as the specialty in Industries Directory.",
      validation: rule => rule.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).custom(async (value, context) => {
        if (!value) return true;
        const id = context.document?._id.replace(/^drafts\./, "") ?? "";
        const count = await context.getClient({ apiVersion: "2026-09-17" }).fetch<number>(
          'count(*[_type == "industrySpecialty" && specialty == $value && !(_id in [$id,$draft])])',
          { value, id, draft: `drafts.${id}` },
        );
        return count === 0 || "A page already exists for this specialty.";
      }),
    }),
    defineField({ name: "heroIndustryLabel", title: "Large bottom heading", type: "string", fieldset: "hero", description: "Defaults to the industry name. Automatically fits on one line." }),
    defineField({ name: "heroTitle", title: "Small specialty statement", type: "text", rows: 3, fieldset: "hero" }),
    ...([
      ["heroIndex", "Studio / expertise text", "Izart Studio\nIndustry expertise"],
      ["heroDiscipline", "Strategy / identity text", "Brand strategy\nVisual identity"],
      ["heroServices", "Services text", "Packaging design\nDigital experiences\nBuilt to stand out"],
    ] as const).map(([name, title, initialValue]) => defineField({ name, title, type: "text", rows: 3, initialValue, fieldset: "hero", description: "Each new line is shown as a separate line in the hero." })),
    defineField({ name: "heroDescription", title: "Hero description", type: "text", rows: 4, fieldset: "hero" }),
    defineField({ name: "heroScrollLabel", title: "Explore label", type: "string", initialValue: "Explore this industry", fieldset: "hero" }),
    ...([
      ["heroShowFrame", "Show white frame"],
      ["heroShowGrid", "Show background grid"],
      ["heroAnimateBlobs", "Animate blobs"],
    ] as const).map(([name, title]) => defineField({ name, title, type: "boolean", initialValue: true, fieldset: "hero" })),
    defineField({
      name: "heroBlobs", title: "Hero background blobs", type: "array", fieldset: "hero",
      description: "Customize this page’s colors and movement. Positions use percentages of the hero: 0 is left/top, 100 is right/bottom. Each blob drifts to its end position and back. Leave empty to automatically generate 2–4 blobs with flowing irregular shapes, occasional soft connections, dark gaps between groups, and varied colors, sizes, positions, directions and speeds for this page. The arrangement stays consistent on refresh. Skincare keeps the red palette from the reference. Add blobs here to override the generated design.",
      validation: rule => rule.max(6),
      of: [defineArrayMember({
        type: "object", title: "Blob",
        initialValue: { color: "#ed0800", x: 18, y: 22, endX: 43, endY: 40, size: 60, stretch: .6, rotation: 25, blur: 80, opacity: .9, duration: 16 },
        fields: [
          defineField({ name: "color", title: "Color (hex)", type: "string", validation: rule => rule.required().regex(/^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, { name: "hex color" }) }),
          ...([ ["x", "Start horizontal (%)"], ["y", "Start vertical (%)"], ["endX", "End horizontal (%)"], ["endY", "End vertical (%)"] ] as const).map(([name, title]) => defineField({ name, title, type: "number", validation: rule => rule.required().min(-25).max(125) })),
          defineField({ name: "size", title: "Size (% of longest hero edge)", type: "number", validation: rule => rule.required().min(10).max(150) }),
          defineField({ name: "stretch", title: "Height relative to width", description: "Lower values create longer, flowing shapes. Empty uses an elongated default.", type: "number", validation: rule => rule.min(.35).max(.85) }),
          defineField({ name: "rotation", title: "Rotation (degrees)", type: "number", validation: rule => rule.min(-180).max(180) }),
          defineField({ name: "blur", title: "Blur (px)", type: "number", validation: rule => rule.required().min(0).max(160) }),
          defineField({ name: "opacity", title: "Opacity (0–1)", type: "number", validation: rule => rule.required().min(0).max(1) }),
          defineField({ name: "delay", title: "Animation delay (seconds)", description: "Use the same duration and delay on blobs that should move together. Negative values start partway through the motion.", type: "number", validation: rule => rule.min(-240).max(120) }),
          defineField({ name: "duration", title: "Travel time (seconds, one way)", type: "number", validation: rule => rule.required().min(10).max(120) }),
        ],
        preview: { select: { color: "color", x: "x", y: "y" }, prepare: ({ color, x, y }) => ({ title: color || "Blob", subtitle: `Starts at ${x}%, ${y}%` }) },
      })],
    }),
    defineField({
      name: "heroImages", title: "Legacy hero images", type: "array", hidden: true,
      description: "Add seven images. The fourth starts in the center card.",
      validation: rule => rule.custom(images => !images?.length || images.length === 7 || "Provide seven images."),
      of: [defineArrayMember({ type: "image", options: { hotspot: true }, fields: [string("alt", "Alternative text")] })],
    }),
    defineField({ name: "problem", title: "The Problem", type: "object", fields: [
      string("heading", "Section heading"), highlighted("statement", "Main statement"), string("actionLabel", "Contact button label"), copyItems("points", "Problem points"),
    ] }),
    defineField({ name: "findings", title: "What We Found", type: "object", fields: [
      string("heading", "Section heading"), string("title", "Lead statement"), text("intro", "Introduction"),
      defineField({ name: "metrics", title: "Graph values", type: "array", of: [defineArrayMember({
        type: "object", fields: [
          defineField({ name: "value", title: "Percentage", type: "number", validation: rule => rule.required().min(0).max(100) }),
          defineField({ name: "description", type: "text", validation: rule => rule.required() }),
        ],
      })] }),
      highlighted("takeaway", "Takeaway"), string("source", "Source"),
    ] }),
    defineField({ name: "outcome", title: "The Outcome", type: "object", fields: [
      text("summary", "Summary"), text("benefit", "Benefit"), text("why", "What you take away"),
    ] }),
    defineField({ name: "whyUs", title: "How we work", type: "object", fields: [
      string("heading", "Heading"), text("intro", "Introduction"), copyItems("reasons", "Reasons"),
    ] }),
    defineField({ name: "faqs", title: "FAQ", type: "array", of: [defineArrayMember({
      type: "object", fields: [string("question", "Question"), text("answer", "Answer")],
    })] }),
  ],
  preview: { select: { title: "specialty", subtitle: "heroTitle" } },
});
