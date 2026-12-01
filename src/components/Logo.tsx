import { Image } from "react-native";
import { MASCOTS, type MascotVariant } from "./mascots";

const MAIN_LOGO = require("../../assets/splash-icon.png");
const MAIN_LOGO_RATIO = 368 / 687; // height / width of the PNG

/** The "spark" main logo (wordmark with the star character). */
export function Logo({ width = 150 }: { width?: number }) {
  return (
    <Image
      source={MAIN_LOGO}
      style={{ width, height: width * MAIN_LOGO_RATIO }}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="Spark"
    />
  );
}

/** The Spark star mascot. `variant` picks the expression/color (default teal). */
export function SparkMark({
  size = 96,
  variant = "teal",
}: {
  size?: number;
  variant?: MascotVariant;
}) {
  const m = MASCOTS[variant];
  return (
    <Image
      source={m.source}
      style={{ width: size, height: size * m.ratio }}
      resizeMode="contain"
      accessibilityIgnoresInvertColors
    />
  );
}
