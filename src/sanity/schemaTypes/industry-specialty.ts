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
    text("heroDescription", "Hero description"),
    defineField({
      name: "heroImages", title: "Hero images — left to right", type: "array",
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
