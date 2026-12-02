import { useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { TextField } from "../../components/TextField";
import { CitySearchField } from "../../components/CitySearchField";
import type { CitySuggestion } from "../../services/citySearch";
import { InterestCard } from "../../components/InterestCard";
import { PreferenceSlider } from "../../components/PreferenceSlider";
import { Button } from "../../components/Button";
import { INTERESTS } from "../../data/interests";
import { useApp } from "../../state/AppStore";
import { colors, radius, spacing } from "../../theme";
import { Icon } from "../../components/Icon";
import { ScreenBackground } from "../../components/ScreenBackground";

const USERNAME_RE = /^[a-z0-9_]+$/;

const PREFS = [
  { key: "environment", label: "What kind of environment do you prefer?", options: ["Relaxed", "Balanced", "Energetic"] },
  { key: "activity", label: "What activity level do you prefer?", options: ["Low", "Medium", "High"] },
  { key: "social", label: "Want to chat with others?", options: ["No", "Maybe", "Yes"] },
] as const;

export default function EditProfileScreen() {
  const router = useRouter();
  const { onboarding, coords, setName, setUsername, setCity, setInterests, setPhoto, setPreference,
    resolveCity, refreshSpaces } = useApp();

  // Local draft so changes only commit on Save (Cancel discards them).
  const [name, setNameDraft] = useState(onboarding.name);
  const [username, setUsernameDraft] = useState(onboarding.username);
  const [city, setCityDraft] = useState(onboarding.city);
  // A picked dropdown suggestion carries real coordinates for the new city.
  const [pickedCity, setPickedCity] = useState<CitySuggestion | null>(null);
  const [interests, setInterestsDraft] = useState<string[]>(onboarding.interests);
  const [photoUri, setPhotoDraft] = useState<string | null>(onboarding.photoUri);
  const [preferences, setPreferencesDraft] = useState(onboarding.preferences);
  const [attempted, setAttempted] = useState(false);

  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!res.canceled && res.assets?.[0]?.uri) setPhotoDraft(res.assets[0].uri);
  };

  const nameValid = name.trim().length > 0;
  const usernameValid = username.length > 0 && USERNAME_RE.test(username);
  const canSave = nameValid && usernameValid;

  const usernameError =
    attempted && username.length === 0
      ? "Please enter a username."
      : attempted && !USERNAME_RE.test(username)
      ? "Use lowercase letters, numbers, and underscores only."
      : undefined;

  const toggle = (id: string) =>
    setInterestsDraft((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    );

  const onSave = () => {
    if (!canSave) {
      setAttempted(true);
      return;
    }
    setName(name.trim());
    setUsername(username);
    setCity(city.trim());
    // New city: move the user's location there so nearby spaces follow it.
    if (city.trim() && city.trim() !== onboarding.city) {
      resolveCity(city, pickedCity?.label === city ? pickedCity.coords : undefined)
        .then((ok) => { if (ok) refreshSpaces(); });
    }
    setInterests(interests);
    setPhoto(photoUri);
    setPreference("environment", preferences.environment);
    setPreference("activity", preferences.activity);
    setPreference("social", preferences.social);
    router.back();
  };

  const rows: (typeof INTERESTS)[] = [];
  for (let i = 0; i < INTERESTS.length; i += 3) rows.push(INTERESTS.slice(i, i + 3));

  const initial = name.trim()[0]?.toUpperCase() || "?";

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.header}>
          <Pressable hitSlop={12} onPress={() => router.back()} style={styles.headerBtn}>
            <Text style={styles.cancel}>Cancel</Text>
          </Pressable>
          <Text style={styles.headerTitle}>Edit profile</Text>
          <Pressable hitSlop={12} onPress={onSave} style={styles.headerBtn}>
            <Text style={[styles.save, !canSave && styles.saveDisabled]}>Save</Text>
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Profile photo */}
          <View style={styles.avatarBlock}>
            <Pressable onPress={pickPhoto} style={styles.avatar}>
              {photoUri ? (
                <Image source={{ uri: photoUri }} style={styles.avatarImg} />
              ) : (
                <Text style={styles.avatarInitial}>{initial}</Text>
              )}
              <View style={styles.cameraBadge}>
                <Icon name="plus" size={16} color={colors.textOnPrimary} />
              </View>
            </Pressable>
            <Pressable onPress={pickPhoto} hitSlop={8}>
              <Text style={styles.photoAction}>
                {photoUri ? "Change photo" : "Add photo"}
              </Text>
            </Pressable>
            {photoUri ? (
              <Pressable onPress={() => setPhotoDraft(null)} hitSlop={8}>
                <Text style={styles.removePhoto}>Remove photo</Text>
              </Pressable>
            ) : null}
          </View>

          <View style={styles.fields}>
            <TextField
              label="Name"
              value={name}
              onChangeText={setNameDraft}
              placeholder="What's your name?"
              valid={nameValid}
              autoCapitalize="words"
              autoCorrect={false}
            />
            <TextField
              label="Username"
              value={username}
              onChangeText={(t) => setUsernameDraft(t.toLowerCase().replace(/\s/g, ""))}
              placeholder="What should your username be?"
              valid={usernameValid}
              error={usernameError}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={20}
            />
            <CitySearchField
              label="Location"
              value={city}
              onChangeText={(text) => {
                setPickedCity(null);
                setCityDraft(text);
              }}
              onPick={setPickedCity}
              near={coords}
            />
          </View>

          <Text style={styles.sectionTitle}>Interests</Text>
          <View style={{ gap: 12 }}>
            {rows.map((row, r) => (
              <View key={r} style={styles.row}>
                {row.map((it) => (
                  <InterestCard
                    key={it.id}
                    icon={it.icon}
                    label={it.label}
                    selected={interests.includes(it.id)}
                    onPress={() => toggle(it.id)}
                  />
                ))}
                {row.length < 3 &&
                  Array.from({ length: 3 - row.length }).map((_, i) => (
                    <View key={`pad-${i}`} style={{ flex: 1 }} />
                  ))}
              </View>
            ))}
          </View>

          <Text style={[styles.sectionTitle, styles.sectionSpacer]}>Preferences</Text>
          <View style={{ gap: 28 }}>
            {PREFS.map((pref) => (
              <PreferenceSlider
                key={pref.key}
                label={pref.label}
                options={[...pref.options]}
                value={preferences[pref.key]}
                onChange={(v) =>
                  setPreferencesDraft((cur) => ({ ...cur, [pref.key]: v }))
                }
              />
            ))}
          </View>

          <View style={styles.footer}>
            <Button label="Save changes" onPress={onSave} disabled={!canSave} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const AVATAR = 96;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  flex: { flex: 1 },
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
  headerBtn: { minWidth: 56 },
  headerTitle: { fontSize: 17, fontWeight: "700", color: colors.text },
  cancel: { fontSize: 15, color: colors.textSecondary },
  save: { fontSize: 15, fontWeight: "700", color: colors.primary, textAlign: "right" },
  saveDisabled: { color: colors.textMuted },

  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xl },
  avatarBlock: { alignItems: "center", gap: spacing.sm, marginBottom: spacing.xl },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: colors.primaryTint,
    borderWidth: 2,
    borderColor: colors.primaryTintBorder,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { fontSize: 40, fontWeight: "800", color: colors.primary },
  avatarImg: { width: "100%", height: "100%", borderRadius: AVATAR / 2 },
  cameraBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primary,
    borderWidth: 3,
    borderColor: colors.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  photoAction: { fontSize: 14, fontWeight: "700", color: colors.primary },
  removePhoto: { fontSize: 13, color: colors.textMuted },

  fields: { gap: 20, marginBottom: spacing.xl },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
    marginBottom: spacing.md,
  },
  row: { flexDirection: "row", gap: 12 },
  sectionSpacer: { marginTop: spacing.xl },
  footer: { marginTop: spacing.xxl },
});
