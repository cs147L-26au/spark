import { View, Text, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { OnboardingScaffold } from "../../components/OnboardingScaffold";
import { InterestCard } from "../../components/InterestCard";
import { INTERESTS } from "../../data/interests";
import { useApp } from "../../state/AppStore";
import { colors } from "../../theme";

const MIN = 3;

export default function InterestsScreen() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const isEdit = edit === "1";
  const { onboarding, toggleInterest } = useApp();
  const selected = onboarding.interests;
  const count = selected.length;
  const canContinue = count >= MIN;

  // Lay out the interest tiles in rows of 3.
  const rows: typeof INTERESTS[] = [];
  for (let i = 0; i < INTERESTS.length; i += 3) {
    rows.push(INTERESTS.slice(i, i + 3));
  }

  return (
    <OnboardingScaffold
      step={2}
      total={5}
      title="Choose 3 or more interests"
      subtitle="You'll be able to make edits later."
      primaryLabel={isEdit ? "Save" : "Continue"}
      onPrimary={() =>
        isEdit ? router.back() : router.push("/(onboarding)/preferences")
      }
      primaryDisabled={!canContinue}
    >
      <View style={{ gap: 12 }}>
        {rows.map((row, r) => (
          <View key={r} style={styles.row}>
            {row.map((it) => (
              <InterestCard
                key={it.id}
                icon={it.icon}
                label={it.label}
                selected={selected.includes(it.id)}
                onPress={() => toggleInterest(it.id)}
              />
            ))}
            {/* pad short last row so tiles keep their size */}
            {row.length < 3 &&
              Array.from({ length: 3 - row.length }).map((_, i) => (
                <View key={`pad-${i}`} style={{ flex: 1 }} />
              ))}
          </View>
        ))}

        <Text style={[styles.counter, canContinue && styles.counterOk]}>
          {count} selected{count < MIN ? ` · pick ${MIN - count} more` : ""}
        </Text>
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 12 },
  counter: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  counterOk: { color: colors.success },
});
