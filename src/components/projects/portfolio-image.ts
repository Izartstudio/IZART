import type { ImageLoaderProps } from "next/image";

export function isSanityPortfolioImage(src: string) {
  return src.startsWith("https://cdn.sanity.io/images/");
}

export function portfolioImageLoader({ src, width, quality = 75 }: ImageLoaderProps) {
  if (!isSanityPortfolioImage(src)) return src;

  const url = new URL(src);
  url.searchParams.set("w", String(Math.min(width, 1920)));
  url.searchParams.set("fit", "max");
  url.searchParams.set("fm", "webp");
  url.searchParams.set("q", String(quality));
  return url.href;
}
