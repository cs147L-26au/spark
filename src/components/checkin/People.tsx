import { useEffect, useRef } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { SparkMark } from "../Logo";
import { useReduceMotion } from "../useReduceMotion";
import { checkinColors, colors, radius, spacing } from "../../theme";

const STICKER_SIZE = 36;

/**
 * A tiny tilted Spark mascot "sticker" stuck on the top-right corner of a card
 * (e.g. people you've sent a spark to). Pops in with a little spring; under
 * Reduce Motion it just appears. Decorative, so it's hidden from screen readers.
 * The parent card needs `position: "relative"` (the RN default) and no overflow clipping.
 */
export function SparkSticker() {
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(reduce ? 1 : 0)).current;

  useEffect(() => {
    if (reduce) {
      scale.setValue(1);
      return;
    }
    const anim = Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 14 });
    anim.start();
    return () => anim.stop();
  }, [reduce, scale]);

  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={[styles.sticker, { transform: [{ scale }, { rotate: "14deg" }] }]}
    >
      <SparkMark size={STICKER_SIZE} variant="yellow" />
    </Animated.View>
  );
}

/** Outline interest pill; shared interests are tinted royal. */
export function InterestChip({ label, shared }: { label: string; shared?: boolean }) {
  return (
    <View style={[styles.chip, shared && styles.chipShared]}>
      <Text style={styles.chipText}>{label}</Text>
    </View>
  );
}

export function InterestChips({
  interests,
  center = false,
}: {
  interests: { id: string; label: string; shared: boolean }[];
  center?: boolean;
}) {
  return (
    <View style={[styles.chips, center && styles.chipsCenter]}>
      {interests.map((i) => (
        <InterestChip key={i.id} label={i.label} shared={i.shared} />
      ))}
    </View>
  );
}

/** Initial-letter avatar ("?" for hidden users). */
export function Avatar({ label, size = 40 }: { label: string; size?: number }) {
  return (
    <View
      style={[styles.avatar, { width: size, height: size, borderRadius: size / 2 }]}
      accessible={false}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.4 }]}>{label}</Text>
    </View>
  );
}

/**
 * Stand-in for a check-in selfie (no camera module in this build): a tall
 * rounded "photo" frame with the person's initial.
 */
export function PhotoPlaceholder({
  initial,
  color,
  width,
  framed = false,
}: {
  initial: string;
  color: string;
  width: number;
  /** Spark-yellow frame (your own verification selfie). */
  framed?: boolean;
}) {
  const height = width * 1.15;
  return (
    <View
      style={[
        styles.photo,
        { width, height, borderRadius: width / 2, backgroundColor: color },
        framed && styles.photoFramed,
      ]}
    >
      <Text style={[styles.photoInitial, { fontSize: width * 0.38 }]}>{initial}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  sticker: { position: "absolute", top: -spacing.md, right: -spacing.sm },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs + 2 },
  chipsCenter: { justifyContent: "center" },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: checkinColors.border,
    backgroundColor: colors.bg,
  },
  chipShared: { backgroundColor: checkinColors.tint, borderColor: checkinColors.primary },
  chipText: { fontSize: 12, color: checkinColors.ink },
  avatar: {
    backgroundColor: checkinColors.avatarBg,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontWeight: "700", color: checkinColors.avatarText },
  photo: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.text,
  },
  photoFramed: { borderWidth: 6, borderColor: checkinColors.accent },
  photoInitial: { fontWeight: "700", color: colors.text, opacity: 0.55 },
});
