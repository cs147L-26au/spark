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
    { icon: "pin", text: "We use your location to verify you're actually at the check-in location." },
    { icon: "users", text: "Your precise location is never shared with other users." },
    { icon: "settings", text: "You can adjust location settings anytime in Settings." },
  ],
};

export const PICTURE_INFO: { title: string; rows: InfoRow[] } = {
  title: "How we use your picture",
  rows: [
    { icon: "pin", text: "We request users' pictures so users know who they're meeting with." },
    {
      icon: "users",
      text: "Your check-in picture is only shown to people you've sparked and received a spark from.",
    },
  ],
};

export const HIDDEN_INFO: { title: string; rows: InfoRow[] } = {
  title: "About hidden users",
  rows: [
    {
      icon: "users",
      text: "You can edit visibility settings based on what user groups you're comfortable meeting with.",
    },
    {
      icon: "hidden",
      text: "We hide users based on your visibility settings. Hidden users can't see you in their checked-in users list, though we still allow you to see their username and why they were hidden for full transparency.",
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
  button: { marginTop: spacing.sm },
});
