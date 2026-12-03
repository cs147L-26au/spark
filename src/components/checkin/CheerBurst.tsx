import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";
import { Confetti } from "../Confetti";
import { SparkMark } from "../Logo";
import { celebrate } from "../haptics";
import { useReduceMotion } from "../useReduceMotion";

/**
 * Small win moment for the check-in verification steps (location verified,
 * selfie taken): a star confetti burst, a success haptic, and a cheering spark
 * that pops onto the corner of the parent. Mount it when the step succeeds.
 * The parent needs `position: "relative"` (the default) and no `overflow: hidden`.
 */
export type BurstOrigin = { x: number; y: number };

export function CheerMascot({
  size = 72,
  onOrigin,
}: {
  size?: number;
  /** Called with the mascot's center in window coordinates, to throw `StarBurst` from. */
  onOrigin?: (origin: BurstOrigin) => void;
}) {
  const reduce = useReduceMotion();
  const pop = useRef(new Animated.Value(reduce ? 1 : 0)).current;
  const box = useRef<React.ComponentRef<typeof View>>(null);
  const reported = useRef(false);

  const measure = () => {
    if (reported.current || !onOrigin) return;
    box.current?.measureInWindow((x, y, w, h) => {
      reported.current = true;
      onOrigin({ x: x + w / 2, y: y + h / 2 });
    });
  };

  useEffect(() => {
    celebrate();
    if (reduce) {
      pop.setValue(1);
      return;
    }
    Animated.spring(pop, {
      toValue: 1,
      friction: 4,
      tension: 140,
      useNativeDriver: true,
    }).start();
  }, [pop, reduce]);

  const rotate = pop.interpolate({ inputRange: [0, 1], outputRange: ["-25deg", "12deg"] });

  // The outer box isn't scaled, so it measures the mascot's real resting spot.
  return (
    <View
      ref={box}
      onLayout={measure}
      collapsable={false}
      pointerEvents="none"
      accessible={false}
      style={[styles.mascot, { right: -size * 0.25, bottom: -size * 0.3 }]}
    >
      <Animated.View style={{ transform: [{ scale: pop }, { rotate }] }}>
        <SparkMark size={size} variant="energetic" />
      </Animated.View>
    </View>
  );
}

/**
 * Star confetti thrown up from the mascot (`from`, via `CheerMascot.onOrigin`)
 * across the whole page. Render it as a sibling after the scaffold, inside a
 * `flex: 1` root, so it covers the header and footer too.
 */
export function StarBurst({ from }: { from: BurstOrigin }) {
  return <Confetti shape="star" from={from} count={40} duration={2600} />;
}

const styles = StyleSheet.create({
  mascot: { position: "absolute", zIndex: 2 },
});
