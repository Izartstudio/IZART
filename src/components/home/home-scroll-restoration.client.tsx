"use client";

import { useLayoutEffect } from "react";

import { useHomeNavigationRevision } from "./home-navigation";

let savedScroll: { revision: number; top: number } | undefined;

export function HomeScrollRestoration() {
  const revision = useHomeNavigationRevision();
  useLayoutEffect(() => {
    const previousPosition = savedScroll?.revision === revision ? savedScroll.top : revision ? 0 : undefined;
    // Run before paint, after Next's route scroll and the sticky sections' setup.
    const frame = requestAnimationFrame(() => {
      if (window.location.pathname !== "/" || window.location.hash) return;
      if (previousPosition !== undefined) window.scrollTo({ top: previousPosition, behavior: "instant" });
      savedScroll = { revision, top: window.scrollY };
    });
    const save = () => {
      if (window.location.pathname === "/") savedScroll = { revision, top: window.scrollY };
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", save);
    };
  }, [revision]);

  return null;
}
