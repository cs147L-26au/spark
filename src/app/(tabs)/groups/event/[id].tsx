import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SparkMark } from "../../../../components/Logo";
import { Tag } from "../../../../components/Tag";
import { useApp } from "../../../../state/AppStore";
import { colors, font, spacing } from "../../../../theme";
import { dateFromKey, GroupsScreen, InviteDialog, PlaceTile, ui } from "../_layout";
import { Icon } from "../../../../components/Icon";

export default function PlanEvent() {
  const { id, added } = useLocalSearchParams<{ id: string; added?: string }>();
  const router = useRouter();
  const { plans, groups, friends, inviteToPlan, updatePlanNotes } = useApp();
  const [inviting, setInviting] = useState(false);
  const plan = plans.find((entry) => entry.id === id);
  const group = groups.find((entry) => entry.id === plan?.groupId);
  if (!plan || !group) return <GroupsScreen back="My Groups"><Text style={font.body}>Plan unavailable.</Text></GroupsScreen>;

  return <GroupsScreen back={group.name} onBack={added ? () => router.dismissTo({
    pathname: "/groups/calendar/[id]", params: { id: group.id, date: plan.date },
  }) : undefined}>
    <Text accessibilityRole="header" style={font.h2}>{dateFromKey(plan.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</Text>
    <View style={ui.card}><Text style={font.h2}>{plan.title}</Text><Text style={font.body}>{plan.time}</Text></View>
    <PlaceTile space={plan.place} detail />
    <View style={ui.card}>
      <Text style={font.label}>Who's joining?</Text>
      <View style={[ui.row, ui.wrap]}>
        {friends.filter(({ id: friendId }) => plan.attendeeIds.includes(friendId)).map(({ id: friendId, name }) => (
          <Tag key={friendId} label={`✓ ${name}`} tone="green" />
        ))}
        {plan.attendeeIds.length > 0 && <Tag label="Invited!" />}
        {plan.joining === "Solo" && <Tag label="Solo" />}
      </View>
      <Pressable accessibilityRole="button" onPress={() => setInviting(true)} style={[ui.card, ui.row, styles.search]}>
        <Icon name="search" size={20} /><Text style={font.caption}>Invite a friend</Text>
      </Pressable>
    </View>
    <View style={ui.card}>
      <Text style={font.label}>My notes</Text>
      <TextInput accessibilityLabel="My notes" placeholder="Add a note about your plan..." placeholderTextColor={colors.textMuted}
        multiline value={plan.notes} onChangeText={(notes) => updatePlanNotes(id, notes)} style={styles.notes} />
    </View>
    {added && <View style={styles.confirmation}>
      <Text accessibilityLiveRegion="polite" style={font.label}>Plan added to calendar!</Text>
      <SparkMark size={84} />
    </View>}
    {inviting && <InviteDialog selected={plan.attendeeIds} invite={(friendId) => inviteToPlan(id, friendId)} close={() => setInviting(false)} />}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  search: { padding: spacing.sm },
  notes: { ...font.body, minHeight: spacing.xxl, textAlignVertical: "top", padding: 0 },
  confirmation: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
});
