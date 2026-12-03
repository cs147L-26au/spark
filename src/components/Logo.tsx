import { useEffect, useRef } from "react";
import { AccessibilityInfo, Animated, Easing, Image, View } from "react-native";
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

/** The standard spark float: up and back over 2.8 s, sine easing, on a loop. */
export const SPARK_FLOAT = { halfCycleMs: 1400, maxLift: 10 } as const;

/** Float distance for a mascot of `size` px: 8% of its size, capped at 10 px. */
export const sparkFloatLift = (size: number) => Math.max(3, Math.min(SPARK_FLOAT.maxLift, size * 0.08));

/**
 * The Spark star mascot. `variant` picks the expression/color (default teal).
 * Every mascot gently floats up and down (design system: Motion). Pass
 * `float={false}` only when a parent already animates it. Respects Reduce Motion.
 */
export function SparkMark({
  size = 96,
  variant = "teal",
  float = true,
}: {
  size?: number;
  variant?: MascotVariant;
  float?: boolean;
}) {
  const m = MASCOTS[variant];
  const width = size * MASCOT_SCALE;
  const y = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!float) return;
    let loop: Animated.CompositeAnimation | undefined;
    let cancelled = false;
    const lift = sparkFloatLift(size);
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled || reduce) return;
      const step = (toValue: number) => Animated.timing(y, {
        toValue, duration: SPARK_FLOAT.halfCycleMs, easing: Easing.inOut(Easing.sin), useNativeDriver: true,
      });
      loop = Animated.loop(Animated.sequence([step(-lift), step(0)]));
      loop.start();
    }).catch(() => {});
    return () => {
      cancelled = true;
      loop?.stop();
    };
  }, [float, size, y]);

  return (
    // Static sized box outside, transform-only Animated.View inside (the same
    // shape as the original onboarding float). Keeps layout stable so the
    // native-driven transform never moves or hides the box in paged lists.
    <View style={{ width: size, height: size * m.ratio, alignItems: "center", justifyContent: "center" }} collapsable={false}>
      <Animated.View style={{ transform: [{ translateY: y }] }} collapsable={false}>
        <Image
          source={m.source}
          style={{ width, height: width * m.ratio }}
          resizeMode="contain"
          accessibilityIgnoresInvertColors
        />
      </Animated.View>
    </View>
  );
}
