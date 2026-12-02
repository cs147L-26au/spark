import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View } from "react-native";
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
  bounce = false,
}: {
  size?: number;
  decoration?: Decoration;
  /** Soft ground shadow under the mascot. */
  ground?: boolean;
  /** Gentle float animation. */
  bounce?: boolean;
}) {
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!bounce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(y, { toValue: -8, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(y, { toValue: 0, duration: 700, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [bounce, y]);

  const box = size * 1.8;

  return (
    <View style={[styles.wrap, { width: box, height: box * 0.85 }]} accessible={false}>
      <Animated.View style={{ transform: [{ translateY: y }] }}>
        <SparkMark
          size={size}
          variant={decoration === "notes" ? "music" : decoration === "sparkles" ? "sparkles" : "teal"}
        />
      </Animated.View>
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
