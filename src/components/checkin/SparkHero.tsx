import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { SparkMark } from "../Logo";
import { checkinColors, colors } from "../../theme";

type Decoration = "notes" | "sparkles" | "none";

/** A tiny 4-point star used as a "delight" accent. */
function Star({ size, color }: { size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 0 Q14 10 24 12 Q14 14 12 24 Q10 14 0 12 Q10 10 12 0Z" fill={color} />
    </Svg>
  );
}

/**
 * The happy sparkle mascot with celebratory decorations, for the "moment"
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
      {decoration === "notes" && (
        <>
          <Text style={[styles.note, { top: "6%", left: "10%" }]}>♪</Text>
          <Text style={[styles.note, { top: "2%", right: "12%" }]}>♪</Text>
          <Text style={[styles.note, { bottom: "26%", right: "6%" }]}>♪)</Text>
          <Text style={[styles.note, { bottom: "26%", left: "6%" }]}>(</Text>
        </>
      )}
      {decoration === "sparkles" && (
        <>
          <View style={[styles.abs, { top: "8%", left: "12%" }]}><Star size={18} color={colors.spark} /></View>
          <View style={[styles.abs, { top: "14%", right: "14%" }]}><Star size={14} color={checkinColors.primary} /></View>
          <View style={[styles.abs, { bottom: "24%", left: "18%" }]}><Star size={11} color={checkinColors.primary} /></View>
          <View style={[styles.abs, { bottom: "22%", right: "12%" }]}><Star size={16} color={colors.sky} /></View>
        </>
      )}
      <Animated.View style={{ transform: [{ translateY: y }] }}>
        <SparkMark size={size} />
      </Animated.View>
      {ground ? <View style={[styles.ground, { width: size * 0.55 }]} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: "center", alignItems: "center", justifyContent: "center" },
  abs: { position: "absolute" },
  note: { position: "absolute", fontSize: 26, color: checkinColors.primary, fontWeight: "700" },
  ground: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.surface,
    marginTop: 6,
  },
});
