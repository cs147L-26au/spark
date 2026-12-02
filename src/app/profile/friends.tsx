import { Image, View, Text, ScrollView, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "../../components/ScreenHeader";
import { ListCard, ListRow } from "../../components/ListRow";
import { useApp } from "../../state/AppStore";
import { colors, spacing } from "../../theme";
import { ScreenBackground } from "../../components/ScreenBackground";
import { Icon } from "../../components/Icon";

export default function FriendsScreen() {
  const { friends } = useApp();
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <ScreenBackground />
      <ScreenHeader title="My Friends" />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {friends.length > 0 ? (
          friends.map((f) => (
            <ListCard key={f.id} style={styles.friendCard}>
              <ListRow
                first
                label={f.name}
                onPress={() => router.push({ pathname: "/profile/friend/[id]", params: { id: f.id } })}
                right={<View style={styles.rowEnd}>
                  {f.photoUri
                    ? <Image source={{ uri: f.photoUri }} style={[styles.avatar, { backgroundColor: f.color }]} />
                    : <View style={[styles.avatar, { backgroundColor: f.color }]} />}
                  <Icon name="chevron-right" size={20} color={colors.textMuted} />
                </View>}
              />
            </ListCard>
          ))
        ) : (
          <Text style={styles.empty}>No friends yet. Invite people from My Groups.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.xl, gap: spacing.md },
  friendCard: { backgroundColor: colors.card },
  avatar: { width: 28, height: 28, borderRadius: 14 },
  rowEnd: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  empty: { fontSize: 14, color: colors.textSecondary, textAlign: "center" },
});
