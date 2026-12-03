import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Easing, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";

type Ctx = {
  /** 0 = shown, 1 = hidden. Drives the tab bar's slide. */
  hidden: Animated.Value;
  setVisible: (visible: boolean) => void;
};

const TabBarVisibilityContext = createContext<Ctx | null>(null);

/** Owns the floating tab bar's show/hide animation. Wrap the Tabs navigator in it. */
export function TabBarVisibilityProvider({ children }: { children: ReactNode }) {
  const hidden = useRef(new Animated.Value(0)).current;
  const [visible, setVisibleState] = useState(true);

  useEffect(() => {
    Animated.timing(hidden, {
      toValue: visible ? 0 : 1,
      // 0.6x of the original 250ms, so the slide feels relaxed.
      duration: Math.round(250 / 0.6),
      // Ease in and out: slow start, quick middle, soft landing.
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, hidden]);

  const setVisible = useCallback((v: boolean) => setVisibleState(v), []);
  const value = useMemo(() => ({ hidden, setVisible }), [hidden, setVisible]);
  return <TabBarVisibilityContext.Provider value={value}>{children}</TabBarVisibilityContext.Provider>;
}

export function useTabBarVisibility(): Ctx {
  const ctx = useContext(TabBarVisibilityContext);
  if (!ctx) throw new Error("useTabBarVisibility must be used inside TabBarVisibilityProvider");
  return ctx;
}

// Ignore tiny jitters so the bar doesn't flicker.
const SCROLL_THRESHOLD = 6;

/**
 * onScroll handler for a tab screen's main list: scrolling down slides the tab
 * bar away, scrolling up (or reaching the top) brings it back.
 * Pass with `scrollEventThrottle={16}`.
 */
export function useTabBarScroll(enabled = true) {
  const setVisible = useContext(TabBarVisibilityContext)?.setVisible;
  const lastY = useRef(0);

  return useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (!enabled || !setVisible) return;
      const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
      const y = contentOffset.y;
      const dy = y - lastY.current;
      lastY.current = y;
      const maxY = contentSize.height - layoutMeasurement.height;
      if (y <= 0) setVisible(true);
      else if (y >= maxY) return; // ignore the iOS bounce at the bottom
      else if (dy > SCROLL_THRESHOLD) setVisible(false);
      else if (dy < -SCROLL_THRESHOLD) setVisible(true);
    },
    [enabled, setVisible]
  );
}
