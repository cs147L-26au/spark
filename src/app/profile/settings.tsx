import { View, Text, ScrollView, Alert, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { ScreenHeader } from "../../components/ScreenHeader";
import { ListCard, ListRow } from "../../components/ListRow";
import { Toggle } from "../../components/Toggle";
import { useApp, type NotificationKey } from "../../state/AppStore";
import { colors, dangerColors, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";

const NOTIFICATIONS: { key: NotificationKey; label: string; subtitle: string }[] = [
  { key: "sparks", label: "Spark requests", subtitle: "When someone checked in nearby sparks you" },
  { key: "mutualSparks", label: "Mutual sparks", subtitle: "When you and someone spark each other" },
  { key: "planReminders", label: "Plan reminders", subtitle: "Before a plan on your calendar starts" },
  { key: "groupInvites", label: "Group invites", subtitle: "When a friend adds you to a calendar" },
  { key: "nearby", label: "Friends nearby", subtitle: "When a friend checks in somewhere close" },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { notificationPrefs, setNotificationPref, deleteAccount } = useApp();

  const confirmDelete = () =>
    Alert.alert(
      "Delete account?",
      "This permanently removes your profile, favorites, check-ins, and plans. This can't be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteAccount();
            router.dismissAll();
            router.replace("/");
          },
        },
      ]
    );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader title="Settings" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <ListCard>
            {NOTIFICATIONS.map((n, i) => (
              <ListRow
                key={n.key}
                first={i === 0}
                label={n.label}
                subtitle={n.subtitle}
                right={
                  <Toggle
                    value={notificationPrefs[n.key]}
                    onValueChange={(on) => setNotificationPref(n.key, on)}
                    accessibilityLabel={n.label}
                  />
                }
              />
            ))}
          </ListCard>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <ListCard>
            <ListRow
              first
              label="Delete account"
              color={dangerColors.text}
              onPress={confirmDelete}
              right={false}
            />
          </ListCard>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  section: { marginTop: spacing.xl, gap: spacing.md },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: colors.text },
});
