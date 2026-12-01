"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteCopy } from "@/content/site-copy";

type ClientCopy = Omit<SiteCopy, "manifesto" | "utility">;
const CopyContext = createContext<ClientCopy | null>(null);

export function SiteCopyProvider({ copy, children }: { copy: ClientCopy; children: ReactNode }) {
  return <CopyContext.Provider value={copy}>{children}</CopyContext.Provider>;
}

export function useSiteCopy() {
  const copy = useContext(CopyContext);
  if (!copy) throw new Error("Site copy provider is missing.");
  return copy;
}
