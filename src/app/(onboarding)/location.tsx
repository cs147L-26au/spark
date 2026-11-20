import { useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { OnboardingScaffold } from "../../components/OnboardingScaffold";
import { TextField } from "../../components/TextField";
import { Button } from "../../components/Button";
import { useApp } from "../../state/AppStore";
import { colors, radius, spacing } from "../../theme";

const INFO_POINTS = [
  { icon: "📍", text: "We only use your city or approximate area to suggest shared spaces nearby." },
  { icon: "🙈", text: "Your exact location is never shown to other people." },
  { icon: "⚙️", text: "You can turn location off anytime in Settings." },
];

export default function LocationScreen() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const isEdit = edit === "1";
  const { onboarding, setCity, requestLocation, resolveCity } = useApp();
  const [showInfo, setShowInfo] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [locatingCity, setLocatingCity] = useState(false);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const city = onboarding.city;
  const hasCity = city.trim().length > 0;

  // Share the phone's GPS location (and let its city label win).
  const onShareLocation = async () => {
    setStatusMsg(null);
    setRequesting(true);
    const result = await requestLocation();
    setRequesting(false);

    // Got a usable fix (or at least coordinates) → continue.
    if (result.status === "ok" || result.coords) {
      isEdit ? router.back() : router.push("/(onboarding)/confirm");
      return;
    }

    // Otherwise explain what happened and let them enter a city instead.
    const messages: Record<string, string> = {
      denied:
        "Location access was denied. Enable it in Settings → Expo Go → Location, or enter your city below.",
      "services-off":
        "Location Services are off. Turn them on in Settings, or enter your city below.",
      unavailable:
        "Couldn't get a location fix. Try again, or enter your city below.",
      error: "Something went wrong getting your location. Enter your city below.",
    };
    setStatusMsg(messages[result.status] ?? messages.error);
  };

  // Use the typed city: geocode it to real coordinates so suggestions come
  // from there, not from the phone's GPS.
  const onContinueWithCity = async () => {
    setStatusMsg(null);
    setLocatingCity(true);
    const ok = await resolveCity(city);
    setLocatingCity(false);
    if (!ok) {
      setStatusMsg(
        `We couldn't find "${city.trim()}". Check the spelling, or share your current location instead.`
      );
      return;
    }
    isEdit ? router.back() : router.push("/(onboarding)/confirm");
  };

  return (
    <OnboardingScaffold
      step={4}
      total={5}
      title="Can we access your location?"
      subtitle="We use it to recommend shared spaces near you."
      primaryLabel={hasCity ? `Continue with ${city.trim()}` : "Share location"}
      onPrimary={hasCity ? onContinueWithCity : onShareLocation}
      primaryLoading={requesting || locatingCity}
    >
      <View style={{ gap: 20 }}>
        <Pressable hitSlop={8} onPress={() => setShowInfo(true)}>
          <Text style={styles.link}>How will it be used?</Text>
        </Pressable>

        {statusMsg ? (
          <View style={styles.statusBox}>
            <Text style={styles.statusText}>{statusMsg}</Text>
          </View>
        ) : null}

        <View style={styles.divider}>
          <View style={styles.line} />
          <Text style={styles.orText}>Or enter your city</Text>
          <View style={styles.line} />
        </View>

        <TextField
          label="City"
          value={city}
          onChangeText={setCity}
          placeholder="Enter city"
          autoCapitalize="words"
          autoCorrect={false}
        />

        {hasCity ? (
          <Pressable hitSlop={8} onPress={onShareLocation} style={styles.cityContinue}>
            <Text style={styles.cityContinueText}>
              Use my current location instead
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* How-it's-used bottom sheet */}
      <Modal
        visible={showInfo}
        transparent
        animationType="fade"
        onRequestClose={() => setShowInfo(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setShowInfo(false)}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>How we use your location</Text>
            <View style={{ gap: 16, marginVertical: 20 }}>
              {INFO_POINTS.map((pt) => (
                <View key={pt.text} style={styles.pointRow}>
                  <Text style={styles.pointIcon}>{pt.icon}</Text>
                  <Text style={styles.pointText}>{pt.text}</Text>
                </View>
              ))}
            </View>
            <Button label="Got it" onPress={() => setShowInfo(false)} />
          </Pressable>
        </Pressable>
      </Modal>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  link: { fontSize: 15, fontWeight: "600", color: colors.primary },
  statusBox: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    padding: 14,
  },
  statusText: { fontSize: 13, color: colors.primaryDark, lineHeight: 19 },
  cityContinue: { alignSelf: "flex-start", paddingVertical: 4 },
  cityContinueText: { fontSize: 15, fontWeight: "700", color: colors.primary },
  divider: { flexDirection: "row", alignItems: "center", gap: 12 },
  line: { flex: 1, height: 1, backgroundColor: colors.border },
  orText: { fontSize: 13, color: colors.textMuted },
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(10,15,30,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  sheetTitle: { fontSize: 19, fontWeight: "700", color: colors.text },
  pointRow: { flexDirection: "row", gap: 12, alignItems: "flex-start" },
  pointIcon: { fontSize: 18, width: 24 },
  pointText: { flex: 1, fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
});
