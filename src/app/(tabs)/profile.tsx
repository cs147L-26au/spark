import { View, Text, Image, Pressable, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { INTERESTS, type Interest } from "../../data/interests";
import { useApp } from "../../state/AppStore";
import { colors, radius, spacing } from "../../theme";
import { ListCard, ListRow } from "../../components/ListRow";
import { Icon, type IconName } from "../../components/Icon";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useTabBarSpace } from "../../components/tabBarLayout";
import { useTabBarScroll } from "../../components/TabBarVisibility";

const PREFS = [
  { key: "environment", label: "Environment", options: ["Relaxed", "Balanced", "Energetic"] },
  { key: "activity", label: "Activity level", options: ["Low", "Medium", "High"] },
  { key: "social", label: "Chat with others", options: ["No", "Maybe", "Yes"] },
] as const;

const PLACEHOLDER_NAME = "Jane Stanford";

const MORE: { icon: IconName; label: string; href: Href }[] = [
  { icon: "calendar", label: "My Groups", href: "/groups" },
  { icon: "friends", label: "My Friends", href: "/profile/friends" },
  { icon: "settings", label: "Settings", href: "/profile/settings" },
  { icon: "help", label: "Help & Feedback", href: "/profile/help" },
];

export default function ProfileScreen() {
  const tabBarSpace = useTabBarSpace();
  const onTabScroll = useTabBarScroll();
  const router = useRouter();
  const { onboarding } = useApp();
  const { name, username, city, interests, photoUri, preferences } = onboarding;

  const initial = (name.trim() || PLACEHOLDER_NAME)[0].toUpperCase();
  const selected = interests
    .map((id) => INTERESTS.find((i) => i.id === id))
    .filter((i): i is Interest => !!i);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScreenBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: tabBarSpace }]}
        onScroll={onTabScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topRow}>
          <Text style={styles.h1}>Profile</Text>
          <Pressable
            hitSlop={10}
            onPress={() => router.push("/profile/edit")}
            style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
          >
            <Text style={styles.editBtnText}>Edit</Text>
          </Pressable>
        </View>

        {/* Identity */}
        <View style={styles.identity}>
          <View style={styles.avatar}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarInitial}>{initial}</Text>
            )}
          </View>
          <Text style={styles.name} numberOfLines={2} ellipsizeMode="tail">{name.trim() || PLACEHOLDER_NAME}</Text>
          {username ? <Text style={styles.username}>@{username}</Text> : null}
          <Pressable
            hitSlop={12}
            onPress={() =>
              router.push({ pathname: "/(onboarding)/location", params: { edit: "1" } })
            }
            accessibilityRole="button"
            accessibilityLabel={`Location: ${city || "not set"}. Tap to change.`}
            style={({ pressed }) => [styles.locationRow, pressed && styles.pressed]}
          >
            <Text style={styles.location}>{city || "Set your location"}</Text>
            <Icon name="chevron-right" size={16} color={colors.textSecondary} />
          </Pressable>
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
              No interests yet — tap Edit to add some.
            </Text>
          )}
        </View>

        {/* Preferences */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <ListCard>
            {PREFS.map((pref, i) => {
              const idx = Math.max(
                0,
                Math.min(pref.options.length - 1, Math.round(preferences[pref.key]))
              );
              return (
                <ListRow
                  key={pref.key}
                  first={i === 0}
                  label={pref.label}
                  right={<Text style={styles.prefValue}>{pref.options[idx]}</Text>}
                />
              );
            })}
          </ListCard>
        </View>

        {/* Groups, friends, settings, help (formerly the side menu) */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>More</Text>
          <ListCard>
            {MORE.map((item, i) => (
              <ListRow
                key={item.label}
                first={i === 0}
                icon={item.icon}
                label={item.label}
                onPress={() => router.push(item.href)}
              />
            ))}
          </ListCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const AVATAR = 104;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  h1: { fontSize: 26, fontWeight: "700", color: colors.text },
  editBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  editBtnText: { fontSize: 14, fontWeight: "700", color: colors.primary },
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
