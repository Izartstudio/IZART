"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

export const transitionEvent = "izart:page-transition";
export type TransitionRequest = { navigate: () => void; accepted: boolean; destination: string; variant?: "pixels" | "flow" };

export default function TransitionLink({ onNavigate, ...props }: ComponentProps<typeof Link>) {
  const router = useRouter();
  return <Link {...props} onNavigate={event => {
    let cancelled = false;
    onNavigate?.({ preventDefault: () => { cancelled = true; event.preventDefault(); } });
    if (cancelled || typeof props.href !== "string") return;
    const destination = new URL(props.href, window.location.href);
    // Homepage arrivals, filters and anchors navigate without the page transition.
    if (destination.origin !== window.location.origin || destination.pathname === "/" || destination.pathname === window.location.pathname) return;
    const href = props.href;
    const request: TransitionRequest = {
      accepted: false,
      variant: window.location.pathname === "/services" && destination.pathname === "/projects" ? "pixels"
        : window.location.pathname === "/projects" && destination.pathname === "/services" ? "flow" : undefined,
      destination: decodeURIComponent(destination.pathname.split("/").filter(Boolean).at(-1) || "Studio").replace(/-/g, " "),
      navigate: () => {
        if (props.replace) router.replace(href, { scroll: props.scroll });
        else router.push(href, { scroll: props.scroll });
      },
    };
    window.dispatchEvent(new CustomEvent(transitionEvent, { detail: request }));
    if (request.accepted) event.preventDefault();
  }} />;
}
