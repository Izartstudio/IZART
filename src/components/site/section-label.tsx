import type { ComponentProps } from "react";

type SectionLabelProps = Omit<ComponentProps<"h2">, "title" | "children"> & { title: string };

export function SectionLabel({ title, className, ...props }: SectionLabelProps) {
  return <h2 {...props} className={["section-selection", className].filter(Boolean).join(" ")}>
    <span className="section-selection__text">{title}</span>
    {["top", "right", "bottom", "left"].map(edge => <i key={edge} className={`selection-border selection-border--${edge}`} aria-hidden="true" />)}
  </h2>;
}
