import type { Space } from "./spaces";

/**
 * Filter data for space lists (Home "See more" pages). No backend: every
 * attribute is derived deterministically from the space id, so the demo is
 * repeatable and real (Places) spaces get attributes too.
 */

export type Energy = "relaxed" | "balanced" | "energetic";
export type Setting = "indoors" | "outdoors";
export type ReviewBucket = "few" | "some" | "many";
export type RatingBucket = "top" | "good" | "fair";
export type TimeWindow = "morning" | "afternoon" | "evening" | "late";
export type AccessFeature = "wheelchair" | "restroom" | "asl" | "hearingLoop" | "captions" | "sensory";

export type SpaceAttributes = {
  miles: number;
  energy: Energy;
  setting: Setting;
  reviews: number;
  rating: number;
  /** Minutes after midnight. */
  opens: number;
  closes: number;
  wifi: boolean;
  access: AccessFeature[];
};

export type SpaceFilters = {
  /** Upper bound in miles. `MAX_MILES` means any distance. */
  maxMiles: number;
  types: string[];
  energy: Energy[];
  setting: Setting[];
  reviews: ReviewBucket[];
  ratings: RatingBucket[];
  hours: "any" | "open" | "custom";
  windows: TimeWindow[];
  wifi: boolean;
  access: AccessFeature[];
};

export const MAX_MILES = 10;
export const MILES_STEP = 0.5;

export const DEFAULT_FILTERS: SpaceFilters = {
  maxMiles: MAX_MILES,
  types: [],
  energy: [],
  setting: [],
  reviews: [],
  ratings: [],
  hours: "any",
  windows: [],
  wifi: false,
  access: [],
};

export const ENERGY_OPTIONS: ReadonlyArray<readonly [Energy, string]> = [
  ["relaxed", "Relaxed"], ["balanced", "Balanced"], ["energetic", "Energetic"],
];
export const SETTING_OPTIONS: ReadonlyArray<readonly [Setting, string]> = [
  ["indoors", "Indoors"], ["outdoors", "Outdoors"],
];
export const REVIEW_OPTIONS: ReadonlyArray<readonly [ReviewBucket, string]> = [
  ["many", "50+ reviews"], ["some", "10 to 49 reviews"], ["few", "Under 10 reviews"],
];
export const RATING_OPTIONS: ReadonlyArray<readonly [RatingBucket, string]> = [
  ["top", "4.5 stars and up"], ["good", "4 to 4.4 stars"], ["fair", "Under 4 stars"],
];
export const HOURS_OPTIONS: ReadonlyArray<readonly [SpaceFilters["hours"], string]> = [
  ["any", "Any"], ["open", "Open now"], ["custom", "Custom"],
];
export const WINDOW_OPTIONS: ReadonlyArray<readonly [TimeWindow, string, number, number]> = [
  ["morning", "Morning", 6 * 60, 12 * 60],
  ["afternoon", "Afternoon", 12 * 60, 17 * 60],
  ["evening", "Evening", 17 * 60, 21 * 60],
  ["late", "Late night", 21 * 60, 24 * 60],
];
export const ACCESS_OPTIONS: ReadonlyArray<readonly [AccessFeature, string]> = [
  ["wheelchair", "Wheelchair accessible"],
  ["restroom", "Accessible restroom"],
  ["asl", "ASL-friendly staff"],
  ["hearingLoop", "Hearing loop"],
  ["captions", "Captions on screens"],
  ["sensory", "Sensory-friendly hours"],
];

const ACCESS_LIKELIHOOD: Record<AccessFeature, number> = {
  wheelchair: 80, restroom: 60, asl: 25, hearingLoop: 20, captions: 30, sensory: 35,
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const OUTDOOR_TYPES = ["park", "market", "fitness", "film", "volunteering", "photography", "trail"];
const HOURS_BY_TYPE: Record<string, [number, number]> = {
  cafe: [7, 20], library: [9, 20], park: [6, 22], museum: [10, 17], bookstore: [9, 21],
  studio: [10, 21], gallery: [11, 18], community: [8, 21], restaurant: [11, 23],
};

/** Deterministic filter attributes for any space. */
export function getSpaceAttributes(space: Space): SpaceAttributes {
  const h = hash(space.id);
  const type = space.type.toLowerCase();
  const parsed = /([\d.]+)\s*mile/.exec(space.distance);
  const miles = parsed ? Number(parsed[1]) : 0.2 + (h % 48) / 10;
  const [openHour, closeHour] = HOURS_BY_TYPE[type] ?? [8 + (h % 4), 18 + ((h >>> 4) % 5)];
  // Common features are likelier (most spaces are step-free; few have hearing loops).
  const access = ACCESS_OPTIONS.map(([id]) => id)
    .filter((id) => hash(`${space.id}:${id}`) % 100 < ACCESS_LIKELIHOOD[id]);
  return {
    miles,
    energy: (["relaxed", "balanced", "energetic"] as const)[(h >>> 2) % 3],
    setting: OUTDOOR_TYPES.some((t) => type.includes(t)) ? "outdoors" : "indoors",
    reviews: (h >>> 8) % 130,
    rating: Math.round((3.2 + ((h >>> 12) % 19) / 10) * 10) / 10,
    opens: openHour * 60,
    closes: closeHour * 60,
    wifi: !type.includes("park") && (h >>> 16) % 4 !== 0,
    access,
  };
}

const reviewBucket = (n: number): ReviewBucket => (n >= 50 ? "many" : n >= 10 ? "some" : "few");
const ratingBucket = (r: number): RatingBucket => (r >= 4.5 ? "top" : r >= 4 ? "good" : "fair");
const openDuring = (a: SpaceAttributes, from: number, to: number) => a.opens < to && a.closes > from;

/**
 * Within a group, choices are OR'd ("Cafe or Park"). Groups are AND'd together.
 * Accessibility features are AND'd: a space must have every one picked.
 */
export function matchesFilters(space: Space, f: SpaceFilters, now: Date = new Date()): boolean {
  const a = getSpaceAttributes(space);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (f.maxMiles < MAX_MILES && a.miles > f.maxMiles) return false;
  if (f.types.length && !f.types.includes(space.type)) return false;
  if (f.energy.length && !f.energy.includes(a.energy)) return false;
  if (f.setting.length && !f.setting.includes(a.setting)) return false;
  if (f.reviews.length && !f.reviews.includes(reviewBucket(a.reviews))) return false;
  if (f.ratings.length && !f.ratings.includes(ratingBucket(a.rating))) return false;
  if (f.hours === "open" && !(a.opens <= nowMinutes && nowMinutes < a.closes)) return false;
  if (f.hours === "custom" && f.windows.length &&
    !WINDOW_OPTIONS.some(([id, , from, to]) => f.windows.includes(id) && openDuring(a, from, to))) return false;
  if (f.wifi && !a.wifi) return false;
  if (f.access.some((feature) => !a.access.includes(feature))) return false;
  return true;
}

/** How many filter groups are on (for the filter button's label). */
export function activeFilterCount(f: SpaceFilters): number {
  return [
    f.maxMiles < MAX_MILES, f.types.length, f.energy.length, f.setting.length, f.reviews.length,
    f.ratings.length, f.hours !== "any", f.wifi, f.access.length,
  ].filter(Boolean).length;
}
