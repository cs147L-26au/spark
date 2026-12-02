import { INTERESTS } from "./interests";
import type { Space } from "./spaces";

/**
 * Home "explore" sections. Each section lists 30 cards: real spaces where they
 * fit, then deterministic placeholder spaces (stable ids, so the demo repeats
 * and the space detail page can still open them via getPlaceholderSpace).
 */
export type HomeSectionId = "for-you" | "events" | "rising";

export type HomeSection = { id: HomeSectionId; title: string };

export const HOME_SECTIONS: HomeSection[] = [
  { id: "for-you", title: "Picked for you" },
  { id: "events", title: "Happening nearby" },
  { id: "rising", title: "On the rise" },
];

export const SECTION_SIZE = 30;
export const SECTION_PREVIEW = 6;

export type SectionItem = {
  space: Space;
  /** Extra line on the card: event time, check-in trend, or why it's picked. */
  highlight?: string;
};

export function getHomeSection(id: string): HomeSection | undefined {
  return HOME_SECTIONS.find((s) => s.id === id);
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const HERO_COLORS = ["#C9D6FF", "#AEC2FF", "#BFE6C8", "#E7CDFB", "#FDECC2", "#E3ECFF"];

const PLACE_POOL: { name: string; type: string }[] = [
  { name: "Corner Book Nook", type: "Bookstore" },
  { name: "Maple Street Cafe", type: "Cafe" },
  { name: "Riverside Commons", type: "Park" },
  { name: "Westside Library", type: "Library" },
  { name: "The Clay Studio", type: "Studio" },
  { name: "Oak Grove Park", type: "Park" },
  { name: "Brew & Board", type: "Cafe" },
  { name: "Northgate Rec Center", type: "Community" },
  { name: "Lantern Tea House", type: "Cafe" },
  { name: "Hillside Gardens", type: "Park" },
  { name: "Open Loft Cowork", type: "Studio" },
  { name: "Elm Branch Library", type: "Library" },
  { name: "Sunny Side Bakery", type: "Cafe" },
  { name: "Harbor Art Space", type: "Gallery" },
  { name: "Pine Ridge Trailhead", type: "Park" },
  { name: "Echo Record Lounge", type: "Cafe" },
  { name: "Civic Plaza", type: "Community" },
  { name: "Paper Crane Books", type: "Bookstore" },
  { name: "Bloom Community Garden", type: "Park" },
  { name: "Second Story Cafe", type: "Cafe" },
  { name: "Mosaic Art Museum", type: "Museum" },
  { name: "Juniper Reading Room", type: "Library" },
  { name: "Golden Hour Gardens", type: "Park" },
  { name: "Night Owl Coffee", type: "Cafe" },
  { name: "Tidewater Science Museum", type: "Museum" },
  { name: "Ink & Ember Studio", type: "Studio" },
  { name: "Lakeside Commons", type: "Community" },
  { name: "Firefly Gallery", type: "Gallery" },
  { name: "Old Mill Bookshop", type: "Bookstore" },
  { name: "Meadowbrook Park", type: "Park" },
];

const EVENT_POOL: { name: string; type: string; venue: string }[] = [
  { name: "Jazz on the Lawn", type: "Concert", venue: "Oak Grove Park" },
  { name: "Yoga in the Park", type: "Fitness", venue: "Riverside Commons" },
  { name: "Art Meetup", type: "Art", venue: "Harbor Art Space" },
  { name: "Open Mic Night", type: "Music", venue: "Echo Record Lounge" },
  { name: "Board Game Night", type: "Games", venue: "Brew & Board" },
  { name: "Saturday Farmers Market", type: "Market", venue: "Civic Plaza" },
  { name: "Silent Book Club", type: "Reading", venue: "Corner Book Nook" },
  { name: "Pottery Drop-in", type: "Crafts", venue: "The Clay Studio" },
  { name: "Sunrise Run Club", type: "Fitness", venue: "Pine Ridge Trailhead" },
  { name: "Outdoor Movie Night", type: "Film", venue: "Hillside Gardens" },
  { name: "Poetry Reading", type: "Reading", venue: "Paper Crane Books" },
  { name: "Salsa Social", type: "Dance", venue: "Northgate Rec Center" },
  { name: "Chess in the Square", type: "Games", venue: "Civic Plaza" },
  { name: "Photo Walk", type: "Photography", venue: "Riverside Commons" },
  { name: "Trivia Night", type: "Games", venue: "Second Story Cafe" },
  { name: "Garden Volunteer Day", type: "Volunteering", venue: "Bloom Community Garden" },
  { name: "Coding Meetup", type: "Technology", venue: "Open Loft Cowork" },
  { name: "Sketch Club", type: "Art", venue: "Lantern Tea House" },
  { name: "Acoustic Sunset Set", type: "Concert", venue: "Hillside Gardens" },
  { name: "Baking Swap", type: "Food", venue: "Sunny Side Bakery" },
  { name: "Museum After Hours", type: "Art", venue: "Mosaic Art Museum" },
  { name: "Star Gazing Night", type: "Science", venue: "Tidewater Science Museum" },
  { name: "Knitting Circle", type: "Crafts", venue: "Juniper Reading Room" },
  { name: "Frisbee Meetup", type: "Fitness", venue: "Meadowbrook Park" },
  { name: "Latte Art Class", type: "Food", venue: "Night Owl Coffee" },
  { name: "Printmaking Night", type: "Crafts", venue: "Ink & Ember Studio" },
  { name: "Language Exchange", type: "Social", venue: "Lakeside Commons" },
  { name: "Gallery Opening", type: "Art", venue: "Firefly Gallery" },
  { name: "Author Talk", type: "Reading", venue: "Old Mill Bookshop" },
  { name: "Golden Hour Picnic", type: "Social", venue: "Golden Hour Gardens" },
];

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TIMES = ["9 AM", "11 AM", "1 PM", "4 PM", "6 PM", "7:30 PM"];
const PRICES = ["Free", "Free", "$", "$$"];

/** "Today", "Tomorrow", or the full weekday name for `offset` days from now. */
export function dayLabel(offset: number, from: Date = new Date()): string {
  if (offset === 0) return "Today";
  if (offset === 1) return "Tomorrow";
  return WEEKDAYS[(from.getDay() + offset) % 7];
}

function distanceFor(seed: string): string {
  const tenths = 2 + (hash(seed) % 28); // 0.2 to 2.9 miles
  const miles = (tenths / 10).toFixed(1);
  return `${miles} ${miles === "1.0" ? "mile" : "miles"} away`;
}

/** A placeholder space for `section` at position `i` (stable across renders). */
function placeholder(section: HomeSectionId, i: number): Space {
  const id = `ph-${section}-${i}`;
  const h = hash(id);
  const heroColor = HERO_COLORS[h % HERO_COLORS.length];
  if (section === "events") {
    const ev = EVENT_POOL[i % EVENT_POOL.length];
    return {
      id,
      name: ev.name,
      type: ev.type,
      distance: distanceFor(id),
      // >>> keeps the shifted hash unsigned, so the index is never negative.
      hours: `${dayLabel(h % 7)}, ${TIMES[(h >>> 3) % TIMES.length]}`,
      price: PRICES[(h >>> 6) % PRICES.length],
      heroColor,
      emoji: "",
      tags: [{ label: ev.type, tone: "blue" }],
      description: `${ev.name} at ${ev.venue}. Come solo or bring a friend.`,
      checkins: 4 + (h % 20),
    };
  }
  const place = PLACE_POOL[(i + (section === "rising" ? 7 : 0)) % PLACE_POOL.length];
  return {
    id,
    name: place.name,
    type: place.type,
    distance: distanceFor(id),
    hours: `Open until ${["6 PM", "8 PM", "9 PM", "10 PM"][h % 4]}`,
    heroColor,
    emoji: "",
    tags: [{ label: place.type, tone: "green" }],
    description: `A friendly ${place.type.toLowerCase()} where people come to hang out and meet.`,
    checkins: 3 + (h % 25),
  };
}

/** Resolves a placeholder id (e.g. "ph-events-3") back to its space. */
export function getPlaceholderSpace(id: string): Space | undefined {
  const m = /^ph-(for-you|events|rising)-(\d+)$/.exec(id);
  return m ? placeholder(m[1] as HomeSectionId, Number(m[2])) : undefined;
}

function matchesInterests(space: Space, interestLabels: string[]): number {
  const text = `${space.type} ${space.tags.map((t) => t.label).join(" ")} ${space.description}`.toLowerCase();
  return interestLabels.filter((l) => text.includes(l.toLowerCase())).length;
}

/** The 20 cards for a section, built from the real spaces + placeholders. */
export function getSectionItems(
  id: HomeSectionId,
  spaces: Space[],
  interestIds: string[]
): SectionItem[] {
  const fill = (start: number, count: number) =>
    Array.from({ length: count }, (_, k) => placeholder(id, start + k));

  if (id === "events") {
    // Day, time, and price already show on the card's meta line.
    return fill(0, SECTION_SIZE).map((space) => ({ space }));
  }

  if (id === "rising") {
    const real = [...spaces].sort((a, b) => b.checkins - a.checkins).slice(0, SECTION_SIZE);
    const all = [...real, ...fill(real.length, SECTION_SIZE - real.length)];
    // Trend counts fall off down the list so the ranking reads naturally.
    return all.map((space, i) => ({
      space,
      highlight: `${Math.max(3, 40 - i * 2 - (hash(space.id) % 2))} check-ins this week`,
    }));
  }

  // "for-you": real spaces that match the user's interests first.
  const labels = INTERESTS.filter((it) => interestIds.includes(it.id)).map((it) => it.label);
  const real = [...spaces]
    .sort((a, b) => matchesInterests(b, labels) - matchesInterests(a, labels))
    .slice(0, SECTION_SIZE);
  const all = [...real, ...fill(real.length, SECTION_SIZE - real.length)];
  return all.map((space) => {
    const hits = labels.filter((l) => matchesInterests(space, [l]) > 0);
    return { space, highlight: hits[0] ? `Great for ${hits[0].toLowerCase()}` : undefined };
  });
}
