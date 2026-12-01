import { useSafeAreaInsets } from "react-native-safe-area-context";

/**
 * Floating tab bar geometry, shared by the tab layout and the tab screens.
 * The bar floats over the screens, so tab screens pad their bottom content by
 * `useTabBarSpace()` to keep the last items from hiding behind it.
 */
export const TAB_BAR = {
  itemHeight: 44,
  paddingTop: 10,
  paddingBottom: 15,
  /** Gap between the bar and the screen's left/right edges. */
  sideMargin: 16,
  /** Minimum gap between the bar and the bottom of the screen. */
  bottomMargin: 12,
  radius: 24,
  /** How far the darkening gradient extends above the bar. */
  fadeAbove: 28,
} as const;

export const TAB_BAR_HEIGHT = TAB_BAR.paddingTop + TAB_BAR.itemHeight + TAB_BAR.paddingBottom;

/** Distance from the bottom of the screen to the bottom of the floating bar. */
export function useTabBarBottomOffset(): number {
  // Sit above the iPhone home indicator / Android navigation bar.
  const { bottom } = useSafeAreaInsets();
  return bottom + TAB_BAR.bottomMargin;
}

/** Bottom space a tab screen needs so its content clears the floating bar. */
export function useTabBarSpace(): number {
  return useTabBarBottomOffset() + TAB_BAR_HEIGHT + TAB_BAR.bottomMargin;
}
