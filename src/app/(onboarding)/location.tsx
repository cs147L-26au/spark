import { useEffect, useState } from "react";
import { View, Text, Pressable, Modal, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { OnboardingScaffold } from "../../components/OnboardingScaffold";
import { TextField } from "../../components/TextField";
import { Button } from "../../components/Button";
import { useApp } from "../../state/AppStore";
import { searchCities, type CitySuggestion } from "../../services/citySearch";
import { colors, radius, spacing } from "../../theme";
import { PopupActions } from "../../components/PopupActions";

const INFO_POINTS = [
  { icon: "📍", text: "We use your area to suggest spaces nearby." },
  { icon: "🙈", text: "Others never see your exact location." },
  { icon: "⚙️", text: "You can turn location off anytime in Settings." },
];

export default function LocationScreen() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const isEdit = edit === "1";
  const { onboarding, setCity, requestLocation, resolveCity, refreshSpaces } = useApp();
  const [showInfo, setShowInfo] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [locatingCity, setLocatingCity] = useState(false);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const city = onboarding.city;
  const hasCity = city.trim().length > 0;

  // City autocomplete: the suggestion the user picked (if any) and live results.
  const [picked, setPicked] = useState<CitySuggestion | null>(null);
  const [suggestions, setSuggestions] = useState<CitySuggestion[]>([]);
  const [searching, setSearching] = useState(false);

  // Debounced search as the user types; skip once a suggestion is picked.
  useEffect(() => {
    if (picked && picked.label === city) {
      setSuggestions([]);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      const results = await searchCities(city, controller.signal);
      if (!controller.signal.aborted) {
        setSuggestions(results);
        setSearching(false);
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
      setSearching(false);
    };
  }, [city, picked]);

  const onChangeCity = (text: string) => {
    setPicked(null);
    setStatusMsg(null);
    setCity(text);
  };

  const onPickSuggestion = (s: CitySuggestion) => {
    setPicked(s);
    setSuggestions([]);
    setCity(s.label);
  };

  // Editing (from profile/confirm): reload nearby spaces for the new location
  // and go back. Onboarding: continue to the confirm step.
  const finish = () => {
    if (isEdit) {
      refreshSpaces();
      router.back();
    } else {
      router.push("/(onboarding)/confirm");
    }
  };

  // Share the phone's GPS location (and let its city label win).
  const onShareLocation = async () => {
    setStatusMsg(null);
    setRequesting(true);
    const result = await requestLocation();
    setRequesting(false);

    // Got a usable fix (or at least coordinates) → continue.
    if (result.status === "ok" || result.coords) {
      finish();
      return;
    }

    // Otherwise explain what happened and let them enter a city instead.
    const messages: Record<string, string> = {
      denied:
        "Location access is off. Turn it on in Settings or type your city below.",
      "services-off":
        "Location Services are off. Turn them on in Settings or type your city below.",
      unavailable:
        "We couldn't find you. Try again or type your city below.",
      error: "Something went wrong. Type your city below instead.",
    };
    setStatusMsg(messages[result.status] ?? messages.error);
  };

  // Use the typed city: geocode it to real coordinates so suggestions come
  // from there, not from the phone's GPS.
  const onContinueWithCity = async () => {
    setStatusMsg(null);
    setLocatingCity(true);
    const known = picked && picked.label === city ? picked.coords : undefined;
    const ok = await resolveCity(city, known);
    setLocatingCity(false);
    if (!ok) {
      setStatusMsg(
        `We couldn't find "${city.trim()}". Try picking one from the list.`
      );
      return;
    }
    finish();
  };

  return (
    <OnboardingScaffold
      step={4}
      total={5}
      hideProgress={isEdit}
      title={isEdit ? "Change your location" : "Can we access your location?"}
      subtitle={
        isEdit
          ? "Use your device's current location, or pick a city."
          : "We use it to recommend shared spaces near you."
      }
      primaryLabel={hasCity ? (isEdit ? "Save" : "Continue") : "Share location"}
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
          onChangeText={onChangeCity}
          placeholder="Which city are you in?"
          autoCapitalize="words"
          autoCorrect={false}
        />

        {suggestions.length > 0 ? (
          <View style={styles.dropdown} accessibilityRole="menu">
            {suggestions.map((s, i) => (
              <Pressable
                key={s.id}
                onPress={() => onPickSuggestion(s)}
                accessibilityRole="menuitem"
                accessibilityLabel={s.label}
                style={({ pressed }) => [
                  styles.option,
                  i > 0 && styles.optionDivider,
                  pressed && styles.optionPressed,
                ]}
              >
                <Text style={styles.optionText} numberOfLines={1}>
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>
        ) : searching ? (
          <Text style={styles.searchingText}>Searching…</Text>
        ) : null}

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
            <PopupActions>
              <Button label="Got it" style={styles.popupButton} onPress={() => setShowInfo(false)} />
            </PopupActions>
          </Pressable>
        </Pressable>
      </Modal>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  popupButton: { minWidth: 120 },
  link: { fontSize: 15, fontWeight: "600", color: colors.primary },
  statusBox: {
    backgroundColor: colors.primaryTint,
    borderRadius: radius.md,
    padding: 14,
  },
  statusText: { fontSize: 13, color: colors.primaryDark, lineHeight: 19 },
  cityContinue: { alignSelf: "flex-start", paddingVertical: 4 },
  cityContinueText: { fontSize: 15, fontWeight: "700", color: colors.primary },
  dropdown: {
    marginTop: -spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    overflow: "hidden",
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  optionDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  optionPressed: { backgroundColor: colors.surface },
  optionText: { flex: 1, fontSize: 15, color: colors.text },
  searchingText: { marginTop: -spacing.sm, fontSize: 13, color: colors.textMuted },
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
