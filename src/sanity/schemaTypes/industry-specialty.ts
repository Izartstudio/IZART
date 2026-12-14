import { defineArrayMember, defineField, defineType } from "sanity";

const text = (name: string, title: string) => defineField({ name, title, type: "text", rows: 3 });
const string = (name: string, title: string) => defineField({ name, title, type: "string" });
const copyItems = (name: string, title: string) => defineField({
  name, title, type: "array",
  of: [defineArrayMember({ type: "object", fields: [string("title", "Title"), text("description", "Description")] })],
});
const highlighted = (name: string, title: string) => defineField({
  name, title, type: "text", rows: 4, description: "Wrap text in **double asterisks** to highlight it in green.",
});

export const industrySpecialty = defineType({
  name: "industrySpecialty", title: "Industry Specialty Pages", type: "document",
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
    string("heroTitle", "Hero heading"),
    defineField({ name: "heroActionLabel", title: "Hero button label", type: "string", initialValue: "Get Quote" }),
    defineField({
      name: "heroBlobs", title: "Hero background blobs", type: "array",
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
          defineField({ name: "duration", title: "Travel time (seconds, one way)", type: "number", validation: rule => rule.required().min(10).max(120) }),
        ],
        preview: { select: { color: "color", x: "x", y: "y" }, prepare: ({ color, x, y }) => ({ title: color || "Blob", subtitle: `Starts at ${x}%, ${y}%` }) },
      })],
    }),
    defineField({ name: "heroDescription", title: "Legacy hero description", type: "text", hidden: true }),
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
