import { View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { OnboardingScaffold } from "../../components/OnboardingScaffold";
import { PreferenceSlider } from "../../components/PreferenceSlider";
import { useApp } from "../../state/AppStore";

export default function PreferencesScreen() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const isEdit = edit === "1";
  const { onboarding, setPreference } = useApp();
  const p = onboarding.preferences;

  return (
    <OnboardingScaffold
      step={3}
      total={5}
      title="Adjust your preferences"
      subtitle="We'll use this to recommend shared spaces near you."
      primaryLabel={isEdit ? "Save" : "Continue"}
      onPrimary={() =>
        isEdit ? router.back() : router.push("/(onboarding)/location")
      }
    >
      <View style={{ gap: 32 }}>
        <PreferenceSlider
          label="What kind of environment do you prefer?"
          options={["Relaxed", "Balanced", "Energetic"]}
          value={p.environment}
          onChange={(v) => setPreference("environment", v)}
        />
        <PreferenceSlider
          label="What activity level do you prefer?"
          options={["Low", "Medium", "High"]}
          value={p.activity}
          onChange={(v) => setPreference("activity", v)}
        />
        <PreferenceSlider
          label="Want to chat with others?"
          options={["No", "Maybe", "Yes"]}
          value={p.social}
          onChange={(v) => setPreference("social", v)}
        />
      </View>
    </OnboardingScaffold>
  );
}
