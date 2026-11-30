import { useState } from "react";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SELF, SOLO_GROUP } from "../../../data/friends";
import { DEMO_DATE } from "../../../data/plans";
import { useApp } from "../../../state/AppStore";
import { colors, font, radius, spacing } from "../../../theme";
import { GroupsScreen, Pager, Pill, ui } from "./_layout";
import { Icon } from "../../../components/Icon";

const PAGE_SIZE = 3;

export default function MyGroups() {
  const router = useRouter();
  const { groups, friends, createGroup } = useApp();
  const [page, setPage] = useState(0);
  return <GroupsScreen home>
    <Text accessibilityRole="header" style={font.h1}>My Groups</Text>
    <View style={[ui.row, ui.wrap]}>
      <Pill label="+ New Calendar" onPress={() => {
        const id = createGroup();
        setPage(Math.floor(groups.length / PAGE_SIZE));
        router.push({ pathname: "/groups/calendar/[id]", params: { id } });
      }} />
      <Pill label="+ New Plan" onPress={() => router.push({ pathname: "/groups/builder", params: { id: SOLO_GROUP, date: DEMO_DATE } })} />
    </View>
    {groups.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((group) => (
      <Pressable key={group.id} accessibilityRole="button" style={[ui.card, styles.group]}
        onPress={() => router.push({ pathname: "/groups/calendar/[id]", params: { id: group.id } })}>
        <View style={styles.thumbnail}><Icon name="image" /></View>
        <View style={styles.info}>
          <Text style={font.label}>{group.name}</Text>
          <Text style={font.caption}>{group.memberIds.length} {group.memberIds.length === 1 ? "member" : "members"}</Text>
          <View style={styles.members}>
            {group.memberIds.map((id) => (
              <View key={id} style={[styles.dot, { backgroundColor: id === SELF ? colors.spark : friends.find((entry) => entry.id === id)?.color ?? colors.sky }]} />
            ))}
          </View>
        </View>
      </Pressable>
    ))}
    <Pager page={page} count={Math.ceil(groups.length / PAGE_SIZE)} onChange={setPage} />
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  group: { flexDirection: "row", alignItems: "stretch", gap: spacing.xl },
  thumbnail: { width: "36%", aspectRatio: 1.05, alignItems: "center", justifyContent: "center", backgroundColor: colors.primaryTintBorder, borderRadius: radius.lg },
  info: { flex: 1, justifyContent: "center", gap: spacing.xs },
  members: { flexDirection: "row", flexWrap: "wrap", marginTop: spacing.md },
  dot: { width: spacing.xl, height: spacing.xl, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.bg, marginRight: -spacing.xs },
});
