export type IndustryHeroSettings = {
  heroIndustryLabel?: string;
  heroIndex?: string;
  heroDiscipline?: string;
  heroServices?: string;
  heroScrollLabel?: string;
  heroShowFrame?: boolean;
  heroShowGrid?: boolean;
  heroAnimateBlobs?: boolean;
};

export function getDefaultIndustryHeroSettings(industryLabel: string) {
  return {
    heroIndustryLabel: industryLabel,
    heroIndex: "Izart Studio\nIndustry expertise",
    heroDiscipline: "Brand strategy\nVisual identity",
    heroServices: "Packaging design\nDigital experiences\nBuilt to stand out",
    heroScrollLabel: "Explore this industry",
    heroShowFrame: true,
    heroShowGrid: true,
    heroAnimateBlobs: true,
  };
}

export type IndustryHeroBlob = {
  _key?: string;
  color: string;
  x: number;
  y: number;
  endX: number;
  endY: number;
  size: number;
  stretch?: number;
  rotation?: number;
  blur: number;
  opacity: number;
  duration: number;
  delay?: number;
};

// Seeded variation keeps each page distinct without changing on refresh or hydration.
export function getDefaultIndustryHeroBlobs(slug = "skincare-cosmetics"): IndustryHeroBlob[] {
  let seed = Array.from(slug).reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) >>> 0, 0);
  const random = () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let value = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    value ^= value + Math.imul(value ^ (value >>> 7), 61 | value);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  const between = (min: number, max: number) => min + random() * (max - min);
  const count = 2 + Math.floor(random() * 3);
  const hue = Math.floor(random() * 360);
  const pairDuration = between(10, 14);
  // The upper pair travels inward together, merges, then retreats to dark gaps.
  const areas = count === 2 ? [0, 1] : count === 3 ? [0, 1, random() < .5 ? 2 : 3] : [0, 1, 2, 3];
  return areas.map((area, index) => {
    const right = area % 2 === 1;
    const lower = area > 1;
    const startX = lower
      ? (right ? between(80, 91) : between(12, 23))
      : (right ? between(84, 90) : between(10, 16));
    const endX = lower
      ? (right ? between(74, 84) : between(18, 28))
      : (right ? between(58, 62) : between(38, 42));
    const startY = lower ? between(94, 108) : between(12, 22);
    const endY = lower ? between(82, 94) : between(22, 32);
    const reverse = random() < .5 && lower;
    return {
      _key: `generated-${index}`,
      color: index === 1 && count > 2 ? "#909090" : slug === "skincare-cosmetics"
        ? (lower ? "#f51c0b" : "#ed0800")
        : `hsl(${(hue + Math.round(between(-22, 22)) + index * 12 + 360) % 360} 85% 48%)`,
      x: reverse ? endX : startX,
      y: reverse ? endY : startY,
      endX: reverse ? startX : endX,
      endY: reverse ? startY : endY,
      size: lower ? between(40, 50) : between(50, 58),
      stretch: between(.48, .76),
      rotation: lower ? between(-50, 50) : between(-12, 12),
      blur: lower ? between(40, 60) : between(55, 70),
      opacity: between(.7, .95),
      duration: lower ? between(12, 22) : pairDuration,
      delay: lower ? undefined : -pairDuration * .2,
    };
  });
}
