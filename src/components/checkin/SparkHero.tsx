import { StyleSheet, View } from "react-native";
import { SparkMark } from "../Logo";
import { colors } from "../../theme";

type Decoration = "notes" | "sparkles" | "none";

/**
 * The Spark star mascot (music / sparkles artwork per decoration), for the "moment"
 * screens (first time, checked in, find them, meetup ended).
 */
export function SparkHero({
  size = 120,
  decoration = "sparkles",
  ground = false,
}: {
  size?: number;
  decoration?: Decoration;
  /** Soft ground shadow under the mascot. */
  ground?: boolean;
  /** Kept for older callers. Every spark floats now (see `SparkMark`). */
  bounce?: boolean;
}) {
  const box = size * 1.8;

  return (
    <View style={[styles.wrap, { width: box, height: box * 0.85 }]} accessible={false}>
      {/* SparkMark floats on its own (the standard spark float). */}
      <SparkMark
        size={size}
        variant={decoration === "notes" ? "music" : decoration === "sparkles" ? "sparkles" : "teal"}
      />
      {ground ? <View style={[styles.ground, { width: size * 0.55 }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: "center", alignItems: "center", justifyContent: "center" },
  ground: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    marginTop: 6,
  },
});
