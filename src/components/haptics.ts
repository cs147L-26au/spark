import * as Haptics from "expo-haptics";

/**
 * Thin, crash-safe wrappers around expo-haptics. Haptics are a delight layer:
 * if the platform can't fire them (web, simulator, older device) we just no-op
 * rather than throwing. Call these at "moment" beats — a successful check-in, a
 * mutual spark — and for light confirmation on taps like favoriting.
 */

/** Big celebratory tap — use for check-in success and mutual match. */
export function celebrate() {
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}

/** Soft confirmation — use when saving a favorite or sending a spark. */
export function tapLight() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

/** Selection tick — use for toggles and stepper advances. */
export function tapSelection() {
  Haptics.selectionAsync().catch(() => {});
}
