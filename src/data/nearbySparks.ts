/**
 * Placeholder "other Spark users nearby" for the Discover map. No backend: the
 * positions and colors come from a stable hash, so the map looks the same on
 * every reload for the same center.
 */
export type NearbySpark = {
  id: string;
  lat: number;
  lng: number;
  /** Index into `MAP_SPARK_IMAGES` (teal, purple, yellow). */
  image: number;
};

export const NEARBY_SPARK_COUNT = 10;
/** How far from the center sparks can land, in degrees (about 1 kilometer). */
const SPREAD = 0.009;

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** A 0..1 value from a seed. */
const unit = (seed: string) => (hash(seed) % 10000) / 10000;

export function getNearbySparks(
  center: { lat: number; lng: number },
  count: number = NEARBY_SPARK_COUNT
): NearbySpark[] {
  return Array.from({ length: count }, (_, i) => {
    // Random angle and distance, kept off the user's own dot.
    const angle = unit(`spark:${i}:angle`) * Math.PI * 2;
    const dist = SPREAD * (0.25 + 0.75 * Math.sqrt(unit(`spark:${i}:dist`)));
    return {
      id: `nearby-spark-${i}`,
      lat: center.lat + Math.sin(angle) * dist,
      // Longitude degrees shrink with latitude; widen so the scatter looks round.
      lng: center.lng + (Math.cos(angle) * dist) / Math.cos((center.lat * Math.PI) / 180),
      image: i % 3,
    };
  });
}
