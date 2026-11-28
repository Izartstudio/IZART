export const homeHeroOpeningSlots = 15;

export const homeHeroRatios = {
  "1:1": 1,
  "4:5": 4 / 5,
  "3:4": 3 / 4,
  "2:3": 2 / 3,
  "5:4": 5 / 4,
  "4:3": 4 / 3,
  "3:2": 3 / 2,
  "16:9": 16 / 9,
} as const;

export type HomeHeroArtwork = { url: string; aspectRatio?: number };
