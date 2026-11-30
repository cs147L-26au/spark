import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { Icon } from "./Icon";
import { colors, spacing } from "../theme";

/** Back chevron + centered title, for pages pushed from the profile. */
export function ScreenHeader({ title }: { title: string }) {
  const router = useRouter();
  return (
    <View style={styles.header}>
      <Pressable
        hitSlop={12}
        onPress={() => router.back()}
        style={styles.side}
        accessibilityRole="button"
        accessibilityLabel="Back"
      >
        <Icon name="chevron-left" />
      </Pressable>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <View style={styles.side} />
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  side: { width: 56 },
  title: { fontSize: 17, fontWeight: "700", color: colors.text },
});
