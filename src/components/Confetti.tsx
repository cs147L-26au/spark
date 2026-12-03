import { useEffect, useRef, useState } from "react";
import { AccessibilityInfo, Animated, Dimensions, Easing, StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors } from "../theme";

/** Five-point star in a 24×24 box (the `shape="star"` confetti piece). */
const STAR_PATH =
  "M12 1.5l3.09 6.26 6.91 1-5 4.87 1.18 6.88L12 17.27l-6.18 3.24L7 13.63 2 8.76l6.91-1z";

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
  /** Sampled flight path (thrown mode). Overrides the straight startX/dx/dy line. */
  path?: { xs: number[]; ys: number[] };
};

/** Progress samples for thrown paths (more points = smoother arc). */
const PATH_T = Array.from({ length: 13 }, (_, i) => i / 12);

/**
 * Thrown from a point: each piece flies up and out to a random spot across the
 * whole width, peaks somewhere in the top third, then falls off the bottom.
 */
function makeThrown(count: number, from: { x: number; y: number }): Piece[] {
  return Array.from({ length: count }, (_, i) => {
    const targetX = Math.random() * SCREEN_W;
    const apexY = SCREEN_H * (0.02 + Math.random() * 0.3);
    const endY = SCREEN_H + 40;
    const apexT = 0.28 + Math.random() * 0.12;
    const y0 = Math.min(from.y, SCREEN_H);
    const ys = PATH_T.map((t) =>
      t <= apexT
        ? y0 - (y0 - apexY) * (1 - (1 - t / apexT) ** 2)
        : apexY + (endY - apexY) * ((t - apexT) / (1 - apexT)) ** 2
    );
    const xs = PATH_T.map((t) => from.x + (targetX - from.x) * (1 - (1 - t) ** 2));
    return {
      color: PALETTE[i % PALETTE.length],
      size: 8 + Math.random() * 7,
      startX: from.x,
      dx: targetX - from.x,
      dy: endY - y0,
      rot: (Math.random() - 0.5) * 900,
      delay: 0,
      path: { xs, ys },
    };
  });
}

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
  shape = "rect",
  from,
}: {
  count?: number;
  /** "rect" paper strips (default) or "star" sparkles. */
  shape?: "rect" | "star";
  /**
   * Window coordinates to throw from (e.g. a mascot). Pieces fly up over the
   * whole screen and fall. Render inside a full-screen parent at the window origin.
   */
  from?: { x: number; y: number };
  /** Vertical burst point (where pieces launch from). */
  originY?: number;
  duration?: number;
  onDone?: () => void;
}) {
  const [enabled, setEnabled] = useState(true);
  const pieces = useRef<Piece[]>(from ? makeThrown(count, from) : makePieces(count)).current;
  const thrown = useRef(!!from).current;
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
        // Thrown paths already bake in the arc's speed, so run them linearly.
        easing: thrown ? Easing.linear : Easing.out(Easing.quad),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) onDone?.();
      });
    });
    return () => {
      cancelled = true;
    };
  }, [progress, duration, onDone, thrown]);

  if (!enabled) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((p, i) => {
        const translateY = p.path
          ? progress.interpolate({ inputRange: PATH_T, outputRange: p.path.ys })
          : progress.interpolate({ inputRange: [0, 1], outputRange: [originY, originY + p.dy] });
        const translateX = p.path
          ? progress.interpolate({ inputRange: PATH_T, outputRange: p.path.xs })
          : progress.interpolate({ inputRange: [0, 1], outputRange: [p.startX, p.startX + p.dx] });
        const rotate = progress.interpolate({
          inputRange: [0, 1],
          outputRange: ["0deg", `${p.rot}deg`],
        });
        const opacity = progress.interpolate({
          inputRange: [0, 0.1, 0.75, 1],
          outputRange: [0, 1, 1, 0],
        });
        if (shape === "star") {
          const size = p.size * 1.6;
          return (
            <Animated.View
              key={i}
              style={[
                styles.piece,
                { width: size, height: size, opacity, transform: [{ translateX }, { translateY }, { rotate }] },
              ]}
            >
              <Svg width={size} height={size} viewBox="0 0 24 24">
                <Path d={STAR_PATH} fill={p.color} />
              </Svg>
            </Animated.View>
          );
        }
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
