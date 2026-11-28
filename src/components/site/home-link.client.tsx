"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { restartHome } from "@/components/home/home-navigation";

export function HomeLink(props: Omit<ComponentProps<typeof Link>, "href" | "onNavigate">) {
  return <Link {...props} href="/" onNavigate={restartHome} />;
}
