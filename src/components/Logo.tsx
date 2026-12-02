import { Image, View } from "react-native";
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

// The mascot PNGs have transparent padding around the art. Draw them 1.15×
// larger inside the same layout box so the padding is cropped visually
// and the star itself fills the space.
const MASCOT_SCALE = 1.15;

/** The Spark star mascot. `variant` picks the expression/color (default teal). */
export function SparkMark({
  size = 96,
  variant = "teal",
}: {
  size?: number;
  variant?: MascotVariant;
}) {
  const m = MASCOTS[variant];
  const width = size * MASCOT_SCALE;
  return (
    <View style={{ width: size, height: size * m.ratio, alignItems: "center", justifyContent: "center" }}>
      <Image
        source={m.source}
        style={{ width, height: width * m.ratio }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
      />
    </View>
  );
}
