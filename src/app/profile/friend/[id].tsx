import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ProfileDetails } from "../../../components/ProfileDetails";
import { ScreenBackground } from "../../../components/ScreenBackground";
import { ScreenHeader } from "../../../components/ScreenHeader";
import { useApp } from "../../../state/AppStore";
import { colors, font, spacing } from "../../../theme";

export default function FriendProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { friends } = useApp();
  const friend = friends.find((entry) => entry.id === id);

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader title="Profile" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {friend ? (
          <ProfileDetails {...friend} avatarColor={friend.color} />
        ) : (
          <Text style={styles.empty}>This profile is unavailable.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  empty: { ...font.body, color: colors.textSecondary, marginTop: spacing.xl },
});
