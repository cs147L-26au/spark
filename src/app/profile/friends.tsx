import { View, Text, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "../../components/ScreenHeader";
import { ListCard, ListRow } from "../../components/ListRow";
import { useApp } from "../../state/AppStore";
import { colors, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";

export default function FriendsScreen() {
  const { friends } = useApp();
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader title="My Friends" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {friends.length > 0 ? (
          <ListCard>
            {friends.map((f, i) => (
              <ListRow
                key={f.id}
                first={i === 0}
                label={f.name}
                right={<View style={[styles.avatar, { backgroundColor: f.color }]} />}
              />
            ))}
          </ListCard>
        ) : (
          <Text style={styles.empty}>No friends yet. Invite people from a calendar.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl },
  avatar: { width: 28, height: 28, borderRadius: 14 },
  empty: { fontSize: 14, color: colors.textSecondary, textAlign: "center" },
});
