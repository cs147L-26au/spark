import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { CheckinButton } from "./CheckinButton";
import { Icon, type IconName } from "./Icon";
import { checkinColors, colors, font, radius, shadow, spacing } from "../../theme";

export type InfoRow = { icon: IconName; text: string };

/**
 * Centered disclaimer card over a dimmed backdrop ("How we use your location",
 * "Spark sent to Alex", …). Pass `rows` for icon bullets or `body` for a paragraph.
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
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}} accessibilityViewIsModal>
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Pressable
              hitSlop={12}
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
            >
              <Icon name="close" size={22} />
            </Pressable>
          </View>

          {body ? <Text style={styles.body}>{body}</Text> : null}

          {rows?.map((r) => (
            <View key={r.text} style={styles.row}>
              <Icon name={r.icon} size={20} color={checkinColors.icon} />
              <Text style={styles.rowText}>{r.text}</Text>
            </View>
          ))}

          <CheckinButton label={buttonLabel} onPress={onClose} style={styles.button} />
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
      text: "Choose who you're comfortable meeting in your visibility settings.",
    },
    {
      icon: "hidden",
      text: "We hide people based on your visibility settings. They can't see you either. You can still see their username and why they're hidden.",
    },
  ],
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: checkinColors.overlay,
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
  },
  card: {
    backgroundColor: colors.bg,
    borderRadius: radius.xl,
    padding: spacing.xl,
    gap: spacing.md,
    ...shadow.card,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  title: { ...font.title, flex: 1 },
  body: { ...font.body, color: checkinColors.textSubtle, lineHeight: 21 },
  row: { flexDirection: "row", gap: spacing.md, alignItems: "flex-start" },
  rowText: { ...font.caption, color: colors.text, flex: 1, lineHeight: 19 },
  // Popup CTAs sit in the lower right corner (see DESIGN_SYSTEM.md).
  button: { marginTop: spacing.sm, alignSelf: "flex-end", minWidth: 120 },
});
