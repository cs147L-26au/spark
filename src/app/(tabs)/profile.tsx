import { View, Text, Pressable, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { useApp } from "../../state/AppStore";
import { colors, radius, spacing } from "../../theme";
import { ListCard, ListRow } from "../../components/ListRow";
import type { IconName } from "../../components/Icon";
import { ProfileDetails } from "../../components/ProfileDetails";
import { ScreenBackground } from "../../components/ScreenBackground";
import { useTabBarSpace } from "../../components/tabBarLayout";
import { useTabBarScroll } from "../../components/TabBarVisibility";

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

        <ProfileDetails {...onboarding} name={onboarding.name.trim() || PLACEHOLDER_NAME}
          onEditLocation={() => router.push({ pathname: "/(onboarding)/location", params: { edit: "1" } })} />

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

  section: { marginTop: spacing.xl, gap: spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
});
