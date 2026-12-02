import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { INTERESTS, type Interest } from "../data/interests";
import type { Preferences } from "../state/AppStore";
import { colors, radius, spacing } from "../theme";
import { ListCard, ListRow } from "./ListRow";
import { Icon } from "./Icon";

const PREFS = [
  { key: "environment", label: "Environment", options: ["Relaxed", "Balanced", "Energetic"] },
  { key: "activity", label: "Activity level", options: ["Low", "Medium", "High"] },
  { key: "social", label: "Chat with others", options: ["No", "Maybe", "Yes"] },
] as const;

type ProfileDetailsProps = {
  name: string;
  username?: string;
  city?: string;
  photoUri?: string | null;
  avatarColor?: string;
  interests?: readonly string[];
  preferences?: Preferences;
  onEditLocation?: () => void;
};

export function ProfileDetails({ name, username, city, photoUri, avatarColor, interests = [],
  preferences, onEditLocation }: ProfileDetailsProps) {
  const initial = name.charAt(0).toUpperCase();
  const selected = interests
    .map((id) => INTERESTS.find((interest) => interest.id === id))
    .filter((interest): interest is Interest => !!interest);

  return <>
    <View style={styles.identity}>
      <View style={[styles.avatar, avatarColor && { backgroundColor: avatarColor }]}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.avatarImg} />
        ) : (
          <Text style={styles.avatarInitial}>{initial}</Text>
        )}
      </View>
      <Text style={styles.name} numberOfLines={2} ellipsizeMode="tail">{name}</Text>
      <Text style={styles.username}>{username ? `@${username}` : "No username set"}</Text>
      {onEditLocation ? (
        <Pressable
          hitSlop={12}
          onPress={onEditLocation}
          accessibilityRole="button"
          accessibilityLabel={`Location: ${city || "not set"}. Tap to change.`}
          style={({ pressed }) => [styles.locationRow, pressed && styles.pressed]}
        >
          <Text style={styles.location}>{city || "Set your location"}</Text>
          <Icon name="chevron-right" size={16} color={colors.textSecondary} />
        </Pressable>
      ) : city ? <Text style={styles.location}>{city}</Text> : null}
    </View>

    {/* Interests */}
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Interests</Text>
      {selected.length > 0 ? (
        <View style={styles.chips}>
          {selected.map((it) => (
            <View key={it.id} style={styles.chip}>
              <Text style={styles.chipText}>
                {it.icon} {it.label}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={styles.emptyText}>
          {onEditLocation ? "No interests yet. Tap Edit to add some." : "No interests shared."}
        </Text>
      )}
    </View>

    {/* Preferences */}
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Preferences</Text>
      <ListCard>
        {PREFS.map((pref, i) => {
          const value = preferences?.[pref.key];
          const option = value === undefined ? "Not shared"
            : pref.options[Math.max(0, Math.min(pref.options.length - 1, Math.round(value)))];
          return (
            <ListRow
              key={pref.key}
              first={i === 0}
              label={pref.label}
              right={<Text style={styles.prefValue}>{option}</Text>}
            />
          );
        })}
      </ListCard>
    </View>
  </>;
}

const AVATAR = 104;

const styles = StyleSheet.create({
  pressed: { opacity: 0.7 },
  identity: { alignItems: "center", paddingVertical: spacing.xl, gap: 6 },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    backgroundColor: colors.primaryTint,
    borderWidth: 2,
    borderColor: colors.primaryTintBorder,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  avatarInitial: { fontSize: 44, fontWeight: "800", color: colors.primary },
  avatarImg: { width: "100%", height: "100%", borderRadius: AVATAR / 2 },
  name: { fontSize: 22, fontWeight: "700", color: colors.text },
  username: { fontSize: 15, color: colors.textSecondary },
  locationRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 2 },
  location: { fontSize: 14, color: colors.textSecondary },

  section: { marginTop: spacing.xl, gap: spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipText: { fontSize: 14, fontWeight: "600", color: colors.text },
  emptyText: { fontSize: 14, color: colors.textSecondary, lineHeight: 20 },
  prefValue: { fontSize: 14, fontWeight: "700", color: colors.text },
});
