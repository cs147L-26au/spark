import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Button } from "../Button";
import { PopupActions } from "../PopupActions";
import { Icon, type IconName } from "./Icon";
import { checkinColors, colors, radius, spacing } from "../../theme";

export type InfoRow = { icon: IconName; text: string };

/**
 * Check-in disclaimer sheet ("How we use your location", "Spark sent to Alex", …).
 * Matches the onboarding location step's "How we use your location" sheet
 * exactly: fades in, pinned to the bottom, title + icon rows + "Got it" in
 * PopupActions. Tap the backdrop to dismiss. Pass `rows` for icon bullets or
 * `body` for a paragraph.
 */
export function InfoModal({
  visible,
  title,
  rows,
  body,
  buttonLabel = "Got it",
  onClose,
}: {
  visible: boolean;
  title: string;
  rows?: InfoRow[];
  body?: string;
  buttonLabel?: string;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Close">
        <Pressable style={styles.sheet} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <View style={styles.points}>
            {body ? <Text style={styles.text}>{body}</Text> : null}
            {rows?.map((r) => (
              <View key={r.text} style={styles.row}>
                <View style={styles.iconBox}>
                  <Icon name={r.icon} size={18} color={checkinColors.icon} />
                </View>
                <Text style={[styles.text, styles.rowText]}>{r.text}</Text>
              </View>
            ))}
          </View>
          <PopupActions>
            <Button label={buttonLabel} style={styles.button} onPress={onClose} />
          </PopupActions>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/**
 * Yes/no version of the same sheet: title, a short line, then Cancel on the
 * left and the confirm in the lower right (`PopupActions`). Backdrop cancels.
 */
export function ConfirmModal({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.backdrop} onPress={onCancel} accessibilityLabel="Cancel">
        <Pressable style={styles.sheet} onPress={() => {}} accessibilityViewIsModal>
          <Text style={styles.title} accessibilityRole="header">
            {title}
          </Text>
          <View style={styles.points}>
            <Text style={styles.text}>{body}</Text>
          </View>
          <PopupActions>
            <Button label={cancelLabel} variant="secondary" style={styles.button} onPress={onCancel} />
            <Button label={confirmLabel} style={styles.button} onPress={onConfirm} />
          </PopupActions>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/** Copy for the three disclaimers, shared by every screen that links to them. */
export const LOCATION_INFO: { title: string; rows: InfoRow[] } = {
  title: "How we use your location",
  rows: [
    { icon: "pin", text: "We use your location to confirm you're at the space." },
    { icon: "users", text: "Others never see your exact location." },
    { icon: "settings", text: "You can adjust location settings anytime in Settings." },
  ],
};

export const PICTURE_INFO: { title: string; rows: InfoRow[] } = {
  title: "How we use your picture",
  rows: [
    { icon: "pin", text: "Pictures help people know who they're meeting." },
    {
      icon: "users",
      text: "Only people you match with see your picture.",
    },
  ],
};

export const HIDDEN_INFO: { title: string; rows: InfoRow[] } = {
  title: "About hidden users",
  rows: [
    {
      icon: "users",
      text: "Choose who you're comfortable meeting. Go to Settings, then Check-in visibility.",
    },
    {
      icon: "hidden",
      text: "We hide people based on your visibility settings. They can't see you either. You can still see their username and why they're hidden.",
    },
  ],
};

// Mirrors the sheet styles in (onboarding)/location.tsx, with theme tokens.
const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  title: { fontSize: 19, fontWeight: "700", color: colors.text },
  // 20 matches onboarding exactly (no spacing token for 20).
  points: { gap: spacing.lg, marginVertical: 20 },
  row: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  iconBox: { width: 24, paddingTop: 1 },
  text: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  rowText: { flex: 1 },
  button: { minWidth: 120 },
});
