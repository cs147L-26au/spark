import type { ImageSourcePropType } from "react-native";

/** Spark star mascot graphics (assets/*.png), with their height/width ratio. */
export const MASCOTS = {
  teal: { source: require("../../assets/spark teal.png"), ratio: 207 / 207 },
  yellow: { source: require("../../assets/spark yellow.png"), ratio: 207 / 207 },
  purple: { source: require("../../assets/spark purple 2.png"), ratio: 207 / 207 },
  sparkles: { source: require("../../assets/spark sparkles.png"), ratio: 207 / 218 },
  music: { source: require("../../assets/spark music.png"), ratio: 207 / 207 },
  energetic: { source: require("../../assets/spark energetic.png"), ratio: 207 / 207 },
  confused: { source: require("../../assets/spark confused.png"), ratio: 207 / 207 },
  match: { source: require("../../assets/spark match.png"), ratio: 208 / 293 },
} satisfies Record<string, { source: ImageSourcePropType; ratio: number }>;

export type MascotVariant = keyof typeof MASCOTS;
