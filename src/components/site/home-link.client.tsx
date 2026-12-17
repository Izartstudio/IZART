"use client";

import Link from "@/components/site/transition-link.client";
import type { ComponentProps } from "react";
import { restartHome } from "@/components/home/home-navigation";

export function HomeLink(props: Omit<ComponentProps<typeof Link>, "href" | "onNavigate">) {
  return <Link {...props} href="/" onNavigate={restartHome} />;
}
