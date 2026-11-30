import type { Coords } from "./location";

/** A selectable city suggestion with its coordinates. */
export type CitySuggestion = {
  id: string;
  /** e.g. "Palo Alto, California, United States" */
  label: string;
  coords: Coords;
};

type OpenMeteoResult = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
};

const ENDPOINT = "https://geocoding-api.open-meteo.com/v1/search";

/**
 * Searches for cities matching a partial name, for the location autocomplete.
 * Uses Open-Meteo's free geocoding API (no key needed, works in Expo Go).
 * Returns [] on short input or any network/API error.
 */
export async function searchCities(
  query: string,
  signal?: AbortSignal
): Promise<CitySuggestion[]> {
  // Only the city part is searchable ("Palo Alto, CA" → "Palo Alto").
  const name = query.split(",")[0].trim();
  if (name.length < 2) return [];
  try {
    const url = `${ENDPOINT}?name=${encodeURIComponent(name)}&count=6&language=en&format=json`;
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: OpenMeteoResult[] };
    return (data.results ?? []).map((r) => ({
      id: String(r.id),
      label: [r.name, r.admin1, r.country].filter(Boolean).join(", "),
      coords: { latitude: r.latitude, longitude: r.longitude },
    }));
  } catch {
    return [];
  }
}
