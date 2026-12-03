export function scrollMotionPolicy({ userAgent, nativeTimeline, desktop, reducedMotion }: {
  userAgent: string;
  nativeTimeline: boolean;
  desktop: boolean;
  reducedMotion: boolean;
}) {
  const webkit = /AppleWebKit/i.test(userAgent) && !/Chrome|Chromium|Edg|OPR|Android/i.test(userAgent);
  return {
    smoothWheel: !reducedMotion && desktop && !webkit,
    depth: reducedMotion ? "off" : nativeTimeline ? "native" : webkit ? "off" : "raf",
  } as const;
}
