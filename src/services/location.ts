import * as Location from "expo-location";

export type Coords = { latitude: number; longitude: number };

export type LocationStatus =
  | "ok"
  | "denied" // permission not granted
  | "services-off" // device Location Services switched off
  | "unavailable" // granted, but no position fix (common on simulators)
  | "error";

export type LocationResult = {
  granted: boolean;
  coords: Coords | null;
  city: string | null;
  status: LocationStatus;
};

const pick = (p: Location.LocationObject): Coords => ({
  latitude: p.coords.latitude,
  longitude: p.coords.longitude,
});

/** Fast last-known fix, falling back to a fresh fix with an 8s timeout. */
async function getPosition(): Promise<Coords | null> {
  try {
    const last = await Location.getLastKnownPositionAsync();
    if (last) return pick(last);
  } catch {
    // ignore and try a fresh fix
  }
  try {
    const fresh = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 8000)),
    ]);
    return fresh ? pick(fresh) : null;
  } catch {
    return null;
  }
}

/**
 * Forward-geocodes a typed city/place name to coordinates (no API key needed,
 * uses the OS geocoder). Lets a user pick a location other than their GPS fix.
 */
export async function geocodeCity(name: string): Promise<Coords | null> {
  const q = name.trim();
  if (!q) return null;
  try {
    const [hit] = await Location.geocodeAsync(q);
    if (!hit) return null;
    return { latitude: hit.latitude, longitude: hit.longitude };
  } catch {
    return null;
  }
}

async function reverseCity(coords: Coords): Promise<string | null> {
  try {
    const [place] = await Location.reverseGeocodeAsync(coords);
    if (!place) return null;
    const locality = place.city ?? place.subregion ?? null;
    if (locality) return place.region ? `${locality}, ${place.region}` : locality;
    return place.region ?? null;
  } catch {
    return null;
  }
}

/**
 * Requests permission and resolves the user's coordinates + city.
 * Returns a `status` so the UI can explain what happened instead of failing
 * silently. The OS geocoder is used for the city (no API key needed).
 */
export async function getUserLocation(): Promise<LocationResult> {
  try {
    const enabled = await Location.hasServicesEnabledAsync();
    if (!enabled) {
      return { granted: false, coords: null, city: null, status: "services-off" };
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      return { granted: false, coords: null, city: null, status: "denied" };
    }

    const coords = await getPosition();
    if (!coords) {
      return { granted: true, coords: null, city: null, status: "unavailable" };
    }

    const city = await reverseCity(coords);
    return { granted: true, coords, city, status: "ok" };
  } catch {
    return { granted: false, coords: null, city: null, status: "error" };
  }
}

/** Haversine distance in miles, formatted like "0.3 miles away". */
export function distanceLabel(from: Coords, to: Coords): string {
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLon / 2) ** 2;
  const miles = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const rounded = miles < 10 ? miles.toFixed(1) : Math.round(miles).toString();
  return `${rounded} ${Number(rounded) === 1 ? "mile" : "miles"} away`;
}

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Haversine distance in miles (numeric), e.g. for check-in verification. */
export function distanceMiles(from: Coords, to: Coords): number {
  const R = 3958.8;
  const dLat = toRad(to.latitude - from.latitude);
  const dLon = toRad(to.longitude - from.longitude);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.latitude)) *
      Math.cos(toRad(to.latitude)) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
