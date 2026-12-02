import type { Space } from "./spaces";

/**
 * Filter data for space lists (Home "See more" pages). No backend: every
 * attribute is derived deterministically from the space id, so the demo is
 * repeatable and real (Places) spaces get attributes too.
 */

export type Energy = "relaxed" | "balanced" | "energetic";
export type Setting = "indoors" | "outdoors";
/** Minimum star rating. Picking several keeps the lowest. */
export type RatingMin = "4.5" | "4.0" | "3.5";
export type TimeWindow = "morning" | "afternoon" | "evening" | "late";
export type AccessFeature = "wifi" | "wheelchair" | "restroom" | "asl" | "hearingLoop" | "captions" | "sensory";

export type SpaceAttributes = {
  miles: number;
  energy: Energy;
  setting: Setting;
  rating: number;
  /** Minutes after midnight. */
  opens: number;
  closes: number;
  access: AccessFeature[];
};

export type SpaceFilters = {
  /** Upper bound in miles. `MAX_MILES` means any distance. */
  maxMiles: number;
  types: string[];
  energy: Energy[];
  setting: Setting[];
  ratings: RatingMin[];
  hours: "any" | "open" | "custom";
  windows: TimeWindow[];
  access: AccessFeature[];
};

export const MAX_MILES = 10;
export const MILES_STEP = 0.5;

export const DEFAULT_FILTERS: SpaceFilters = {
  maxMiles: MAX_MILES,
  types: [],
  energy: [],
  setting: [],
  ratings: [],
  hours: "any",
  windows: [],
  access: [],
};

export const ENERGY_OPTIONS: ReadonlyArray<readonly [Energy, string]> = [
  ["relaxed", "Relaxed"], ["balanced", "Balanced"], ["energetic", "Energetic"],
];
export const SETTING_OPTIONS: ReadonlyArray<readonly [Setting, string]> = [
  ["indoors", "Indoors"], ["outdoors", "Outdoors"],
];
export const RATING_OPTIONS: ReadonlyArray<readonly [RatingMin, string]> = [
  ["4.5", "4.5+"], ["4.0", "4.0+"], ["3.5", "3.5+"],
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
  ["wifi", "Free wifi"],
  ["wheelchair", "Wheelchair accessible"],
  ["restroom", "Accessible restroom"],
  ["asl", "ASL-friendly staff"],
  ["hearingLoop", "Hearing loop"],
  ["captions", "Captions on screens"],
  ["sensory", "Sensory-friendly hours"],
];

const ACCESS_LIKELIHOOD: Record<Exclude<AccessFeature, "wifi">, number> = {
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
  const wifi = !type.includes("park") && (h >>> 16) % 4 !== 0;
  const access: AccessFeature[] = [
    ...(wifi ? (["wifi"] as const) : []),
    ...(Object.keys(ACCESS_LIKELIHOOD) as Exclude<AccessFeature, "wifi">[])
      .filter((id) => hash(`${space.id}:${id}`) % 100 < ACCESS_LIKELIHOOD[id]),
  ];
  return {
    miles,
    energy: (["relaxed", "balanced", "energetic"] as const)[(h >>> 2) % 3],
    setting: OUTDOOR_TYPES.some((t) => type.includes(t)) ? "outdoors" : "indoors",
    // Real (Places) spaces keep their real rating.
    rating: space.rating ?? Math.round((3.2 + ((h >>> 12) % 19) / 10) * 10) / 10,
    opens: openHour * 60,
    closes: closeHour * 60,
    access,
  };
}

const openDuring = (a: SpaceAttributes, from: number, to: number) => a.opens < to && a.closes > from;

/**
 * Within a group, choices are OR'd ("Cafe or Park"). Groups are AND'd together.
 * Accessibility features (including free wifi) are AND'd: a space must have every one picked.
 */
export function matchesFilters(space: Space, f: SpaceFilters, now: Date = new Date()): boolean {
  const a = getSpaceAttributes(space);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  if (f.maxMiles < MAX_MILES && a.miles > f.maxMiles) return false;
  if (f.types.length && !f.types.includes(space.type)) return false;
  if (f.energy.length && !f.energy.includes(a.energy)) return false;
  if (f.setting.length && !f.setting.includes(a.setting)) return false;
  if (f.ratings.length && !f.ratings.some((min) => a.rating >= Number(min))) return false;
  if (f.hours === "open" && !(a.opens <= nowMinutes && nowMinutes < a.closes)) return false;
  if (f.hours === "custom" && f.windows.length &&
    !WINDOW_OPTIONS.some(([id, , from, to]) => f.windows.includes(id) && openDuring(a, from, to))) return false;
  if (f.access.some((feature) => !a.access.includes(feature))) return false;
  return true;
}

/** How many filter groups are on (for the filter button's label). */
export function activeFilterCount(f: SpaceFilters): number {
  return [
    f.maxMiles < MAX_MILES, f.types.length, f.energy.length, f.setting.length,
    f.ratings.length, f.hours !== "any", f.access.length,
  ].filter(Boolean).length;
}
