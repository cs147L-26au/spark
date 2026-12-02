import type { Space, SpaceTag } from "../data/spaces";
import { distanceLabel, type Coords } from "./location";

const KEY = process.env.EXPO_PUBLIC_GOOGLE_PLACES_KEY;
const ENDPOINT = "https://places.googleapis.com/v1/places:searchNearby";

/** Whether a real API key is configured. */
export const hasPlacesKey = !!KEY;

// Google place types we surface, mapped to Spark's visual categories.
const CATEGORY: Record<
  string,
  { type: string; emoji: string; color: string }
> = {
  cafe: { type: "Cafe", emoji: "☕️", color: "#C9D6FF" },
  coffee_shop: { type: "Cafe", emoji: "☕️", color: "#C9D6FF" },
  library: { type: "Library", emoji: "📚", color: "#AEC2FF" },
  book_store: { type: "Bookstore", emoji: "📖", color: "#AEC2FF" },
  park: { type: "Park", emoji: "🌳", color: "#BFE6C8" },
  art_gallery: { type: "Gallery", emoji: "🎨", color: "#E7CDFB" },
  community_center: { type: "Community", emoji: "🏛️", color: "#E7CDFB" },
};
const DEFAULT_CAT = { type: "Spot", emoji: "📍", color: "#E7CDFB" };

// Place types to search for (medium-fi "third spaces").
const INCLUDED_TYPES = ["cafe", "library", "park", "book_store"];

type PlacesResponse = {
  places?: GooglePlace[];
  error?: { message?: string };
};

type GooglePlace = {
  id: string;
  displayName?: { text?: string };
  types?: string[];
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  formattedAddress?: string;
  currentOpeningHours?: { openNow?: boolean };
  photos?: { name: string }[];
};

/**
 * Builds a Place Photo media URL the <Image> component can load directly.
 * The endpoint 302-redirects to the actual image; RN's Image follows it.
 */
function buildPhotoUrl(photoName: string, maxWidthPx = 640): string {
  return `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=${maxWidthPx}&key=${KEY}`;
}

/**
 * Fetches real "third spaces" near the given coordinates via the Google
 * Places API (New). Throws on network/API errors so the caller can fall back.
 */
export async function fetchNearbySpaces(
  origin: Coords,
  radiusMeters = 3000
): Promise<Space[]> {
  if (!KEY) throw new Error("Missing EXPO_PUBLIC_GOOGLE_PLACES_KEY");

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": KEY,
      "X-Goog-FieldMask": [
        "places.id",
        "places.displayName",
        "places.types",
        "places.location",
        "places.rating",
        "places.userRatingCount",
        "places.formattedAddress",
        "places.currentOpeningHours.openNow",
        "places.photos",
      ].join(","),
    },
    body: JSON.stringify({
      includedTypes: INCLUDED_TYPES,
      maxResultCount: 20,
      rankPreference: "DISTANCE",
      locationRestriction: {
        circle: {
          center: { latitude: origin.latitude, longitude: origin.longitude },
          radius: radiusMeters,
        },
      },
    }),
  });

  const data: PlacesResponse = await res.json();
  if (!res.ok) {
    throw new Error(data.error?.message ?? `Places API error ${res.status}`);
  }

  return (data.places ?? []).map((p) => toSpace(p, origin));
}

function toSpace(p: GooglePlace, origin: Coords): Space {
  const cat = pickCategory(p.types);
  const coords = p.location
    ? { latitude: p.location.latitude, longitude: p.location.longitude }
    : null;

  const tags: SpaceTag[] = [{ label: cat.type, tone: "blue" }];
  if (p.currentOpeningHours?.openNow !== undefined) {
    tags.push({
      label: p.currentOpeningHours.openNow ? "Open now" : "Closed",
      tone: p.currentOpeningHours.openNow ? "green" : "yellow",
    });
  }
  if (p.rating) {
    tags.push({ label: `★ ${p.rating.toFixed(1)}`, tone: "yellow" });
  }

  const ratingLine =
    p.rating && p.userRatingCount
      ? `Rated ${p.rating.toFixed(1)} by ${p.userRatingCount} people. `
      : "";

  const photoName = p.photos?.[0]?.name;

  return {
    id: p.id,
    name: p.displayName?.text ?? "Unnamed place",
    type: cat.type,
    photoUrl: photoName ? buildPhotoUrl(photoName) : undefined,
    distance: coords ? distanceLabel(origin, coords) : "Nearby",
    hours:
      p.currentOpeningHours?.openNow === undefined
        ? ""
        : p.currentOpeningHours.openNow
        ? "Open now"
        : "Closed now",
    heroColor: cat.color,
    emoji: cat.emoji,
    tags,
    description: `${ratingLine}${p.formattedAddress ?? ""}`.trim(),
    checkins: pseudoCheckins(p.id),
    rating: p.rating,
    lat: coords?.latitude,
    lng: coords?.longitude,
  };
}

function pickCategory(types?: string[]) {
  if (!types) return DEFAULT_CAT;
  for (const t of types) {
    if (CATEGORY[t]) return CATEGORY[t];
  }
  return DEFAULT_CAT;
}

// Google has no "check-in" concept, so derive a stable pseudo-count from the id.
function pseudoCheckins(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return 2 + (hash % 14); // 2..15
}
