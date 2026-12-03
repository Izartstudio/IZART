import { defineField, defineType } from "sanity";
import { defaultSiteCopy } from "../../content/site-copy";

const titles: Record<keyof typeof defaultSiteCopy, string> = {
  home: "Homepage",
  services: "Services and shared sections",
  contact: "Contact page and form",
  careers: "Careers and application form",
  navigation: "Navigation",
  footer: "Footer",
  blog: "Blog",
  portfolio: "Portfolio",
  industries: "Industries",
  manifesto: "Manifesto",
  whyUs: "How we work",
  process: "Our Process",
  utility: "Utility pages",
};

export const siteCopy = defineType({
  name: "siteCopy",
  title: "Site Copy",
  type: "document",
  groups: Object.keys(defaultSiteCopy).map(name => ({ name, title: titles[name as keyof typeof titles] })),
  fields: Object.entries(defaultSiteCopy).map(([name, defaults]) => defineField({
    name,
    title: titles[name as keyof typeof titles],
    group: name,
    type: "object",
    initialValue: defaults,
    fields: Object.entries(defaults).map(([key, value]) => defineField({
      name: key,
      title: key.replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, letter => letter.toUpperCase()),
      type: "text",
      rows: String(value).length > 130 ? 4 : 2,
    })),
  })),
  preview: { prepare: () => ({ title: "Site Copy" }) },
});
