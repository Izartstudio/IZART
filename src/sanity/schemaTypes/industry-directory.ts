import { defineArrayMember, defineField, defineType } from "sanity";

const title = () => defineField({ name: "title", type: "string", validation: rule => rule.required() });
const slug = () => defineField({
  name: "slug",
  title: "URL segment",
  type: "string",
  description: "Keep existing values to preserve links.",
  validation: rule => rule.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

export const industryDirectory = defineType({
  name: "industryDirectory",
  title: "Industries Directory",
  type: "document",
  fields: [
    defineField({ name: "heading", type: "string", validation: rule => rule.required() }),
    defineField({ name: "intro", title: "Introduction", type: "text", validation: rule => rule.required() }),
    defineField({
      name: "groups", title: "Industry groups — drag to reorder", type: "array",
      validation: rule => rule.required().min(1).custom(groups => {
        const entries = (groups ?? []) as { slug?: string; specialties?: { slug?: string }[] }[];
        const groupSlugs = entries.map(group => group.slug).filter(Boolean);
        if (new Set(groupSlugs).size !== groupSlugs.length) return "Each industry needs a different URL segment.";
        const specialtySlugs = entries.flatMap(group => (group.specialties ?? []).map(item => item.slug)).filter(Boolean);
        return new Set(specialtySlugs).size === specialtySlugs.length || "Use unique specialty URL segments across all industries.";
      }),
      of: [defineArrayMember({
        type: "object",
        fields: [
          title(), slug(),
          defineField({
            name: "specialties", type: "array",
            validation: rule => rule.custom(items => {
              const slugs = (items ?? []).map(item => (item as { slug?: string }).slug).filter(Boolean);
              return new Set(slugs).size === slugs.length || "Each specialty needs a different URL segment.";
            }),
            of: [defineArrayMember({ type: "object", fields: [title(), slug()] })],
          }),
          defineField({
            name: "image", title: "Right-side artwork", type: "image",
            description: "Upload unframed artwork. The site renders the frame and grid.",
            fields: [defineField({ name: "alt", title: "Alternative text", type: "string", validation: rule => rule.required() })],
          }),
          defineField({ name: "caption", title: "Artwork heading", type: "string" }),
          defineField({ name: "description", title: "Artwork caption", type: "text" }),
        ],
        preview: { select: { title: "title", media: "image" } },
      })],
    }),
  ],
  preview: { prepare: () => ({ title: "Industries Directory" }) },
});
