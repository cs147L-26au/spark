import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Dimensions, Easing, StyleSheet, View } from "react-native";
import { colors } from "../theme";

/**
 * A lightweight confetti burst built on React Native's built-in Animated — no
 * extra native module, so it runs in Expo Go. A single shared 0→1 progress
 * value drives every piece (native driver, transform + opacity only), so it's
 * cheap. Mounts, bursts once, then fades out and calls `onDone`.
 *
 * Respects Reduce Motion: when the OS setting is on, it renders nothing.
 */

const PALETTE = [colors.spark, colors.primary, colors.sky, colors.mint, colors.spark];
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get("window");

type Piece = {
  color: string;
  size: number;
  startX: number;
  dx: number;
  dy: number;
  rot: number;
  delay: number;
};

function makePieces(count: number): Piece[] {
  const centerX = SCREEN_W / 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = (Math.random() - 0.5) * Math.PI; // fan out left/right
    const spread = 60 + Math.random() * (SCREEN_W / 2);
    return {
      color: PALETTE[i % PALETTE.length],
      size: 8 + Math.random() * 7,
      startX: centerX + (Math.random() - 0.5) * 120,
      dx: Math.sin(angle) * spread,
      dy: SCREEN_H * (0.5 + Math.random() * 0.4),
      rot: (Math.random() - 0.5) * 720,
      delay: Math.random() * 180,
    };
  });
}

export function Confetti({
  count = 16,
  originY = SCREEN_H * 0.28,
  duration = 1900,
  onDone,
}: {
  count?: number;
  /** Vertical burst point (where pieces launch from). */
  originY?: number;
  duration?: number;
  onDone?: () => void;
}) {
  const [enabled, setEnabled] = useState(true);
  const pieces = useRef<Piece[]>(makePieces(count)).current;
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduce) => {
      if (cancelled) return;
      if (reduce) {
        setEnabled(false);
        onDone?.();
        return;
      }
      Animated.timing(progress, {
        toValue: 1,
        duration,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onDone?.();
      });
    });
    return () => {
      cancelled = true;
    };
  }, [progress, duration, onDone]);

  if (!enabled) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => {
        const translateY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [originY, originY + p.dy],
        });
        const translateX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [p.startX, p.startX + p.dx],
        });
        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", `${p.rot}deg`],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.1, 0.75, 1],
          outputRange: [0, 1, 1, 0],
        });
        return (
          <Animated.View
            key={i}
            style={[
              styles.piece,
              {
                width: p.size,
                height: p.size * 0.6,
                backgroundColor: p.color,
                opacity,
                transform: [{ translateX }, { translateY }, { rotate }],
              },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  piece: {
    position: "absolute",
    top: 0,
    left: 0,
    borderRadius: 2,
  },
});
