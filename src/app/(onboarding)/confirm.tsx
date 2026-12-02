import { View, Text, Pressable, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { OnboardingScaffold } from "../../components/OnboardingScaffold";
import { useApp } from "../../state/AppStore";
import { INTERESTS } from "../../data/interests";
import { colors, radius } from "../../theme";
import { Icon } from "../../components/Icon";

const ENV = ["Relaxed", "Balanced", "Energetic"];
const ACT = ["Low activity", "Medium activity", "High activity"];
const SOCIAL = ["Keeps to self", "Open to chat", "Loves to chat"];

export default function ConfirmScreen() {
  const router = useRouter();
  const { onboarding } = useApp();
  const o = onboarding;

  const interestLabels = o.interests
    .map((id) => INTERESTS.find((i) => i.id === id)?.label)
    .filter(Boolean)
    .join(", ");

  // Preferences are stored as continuous values; round to the nearest label.
  const prefsSummary = `${ENV[Math.round(o.preferences.environment)]} · ${
    ACT[Math.round(o.preferences.activity)]
  } · ${SOCIAL[Math.round(o.preferences.social)]}`;

  const rows: { label: string; value: string; href: string }[] = [
    { label: "Name", value: o.name || "—", href: "/(onboarding)/name" },
    { label: "Username", value: o.username ? `@${o.username}` : "—", href: "/(onboarding)/name" },
    { label: "Location", value: o.city || "—", href: "/(onboarding)/location" },
    { label: "Interests", value: interestLabels || "—", href: "/(onboarding)/interests" },
    { label: "Space preferences", value: prefsSummary, href: "/(onboarding)/preferences" },
  ];

  return (
    <OnboardingScaffold
      step={5}
      total={5}
      title="Confirm your information"
      subtitle="Tap any row to edit it."
      primaryLabel="Confirm information"
      onPrimary={() => router.push("/(onboarding)/finding")}
    >
      <View style={styles.card}>
        {rows.map((row, i) => (
          <Pressable
            key={row.label}
            onPress={() =>
              router.push({ pathname: row.href, params: { edit: "1" } } as any)
            }
            style={({ pressed }) => [
              styles.row,
              i < rows.length - 1 && styles.rowBorder,
              pressed && styles.rowPressed,
            ]}
          >
            <View style={styles.rowText}>
              <Text style={styles.rowLabel}>{row.label}</Text>
              <Text style={styles.rowValue} numberOfLines={2}>
                {row.value}
              </Text>
            </View>
            <Icon name="chevron-right" color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    overflow: "hidden",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 12,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowPressed: { backgroundColor: colors.surface },
  rowText: { flex: 1, gap: 3 },
  rowLabel: { fontSize: 13, color: colors.textMuted, fontWeight: "500" },
  rowValue: { fontSize: 15, color: colors.text, fontWeight: "600" },
});
