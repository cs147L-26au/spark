import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SparkMark } from "../../../../components/Logo";
import { SOLO_GROUP } from "../../../../data/friends";
import { DEMO_DATE } from "../../../../data/plans";
import { useApp } from "../../../../state/AppStore";
import { colors, spacing } from "../../../../theme";
import { groupFont, CalendarGrid, dateFromKey, EditButton, GroupMembers, GroupsScreen, GroupsTitle, InviteDialog, InviteeTag, Pill, PlanInviteActions, TextDialog, ui, useGroupPlans, useGroups } from "../_layout";

export default function CalendarScreen() {
  const { id, date } = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { friends } = useApp();
  const { groups, renameGroup, inviteToGroup, sentGroupInvites } = useGroups();
  const { plans, acceptPlanInvite, removePlan } = useGroupPlans();
  const group = groups.find((entry) => entry.id === id);
  const [selected, setSelected] = useState(date ?? DEMO_DATE);
  const [dialog, setDialog] = useState<"name" | "invite">();
  useEffect(() => { if (date) setSelected(date); }, [date]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Group unavailable.</Text></GroupsScreen>;
  const isGroupCalendar = group.id !== SOLO_GROUP;
  function inviteStatus(friendId: string) {
    if (group?.memberIds.includes(friendId)) return "Joined";
    const response = sentGroupInvites[id]?.[friendId];
    if (response === "declined") return "Declined";
    if (response === "invited") return "Invited!";
  }
  const groupPlans = plans.filter((plan) => plan.groupId === group.id);
  const dayPlans = groupPlans.filter((plan) => plan.date === selected);
  const planCounts = new Map<string, number>();
  for (const plan of groupPlans) planCounts.set(plan.date, (planCounts.get(plan.date) ?? 0) + 1);
  return <GroupsScreen back="My Groups">
    <GroupsTitle edit={<EditButton label="Rename group" onPress={() => setDialog("name")} />}>{group.name}</GroupsTitle>
    {isGroupCalendar && <View style={ui.row}>
      <View style={styles.members}><GroupMembers memberIds={group.memberIds} friends={friends} /></View>
      <Pill label="+" accessibilityLabel="Invite to group" onPress={() => setDialog("invite")} />
    </View>}
    <View style={[ui.row, styles.dayRow]}>
      <Text accessibilityRole="header" style={[groupFont.subtitle, ui.flex, styles.dayHeading]}>{dateFromKey(selected).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</Text>
      <Pill label="New Plan" trailingIcon="plus" onPress={() => router.push({ pathname: "/groups/builder", params: { id, date: selected } })} />
    </View>
    {dayPlans.length === 0 && <View style={[ui.card, ui.tealSurface, styles.emptyDay]}>
      <Text style={[groupFont.subtitle, styles.emptyMessage]}>No plans yet</Text>
      <View style={styles.sparks} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <SparkMark size={64} />
        <View style={styles.sparkUpper}><SparkMark size={40} variant="yellow" /></View>
      </View>
    </View>}
    {dayPlans.map((plan) => (
      <View key={plan.id} style={[ui.card, plan.invitePending ? ui.planInviteCard : ui.blueSurface]}>
        <Pressable accessibilityRole="button" hitSlop={spacing.sm} style={styles.planDetails}
          onPress={() => router.push({ pathname: "/groups/event/[id]", params: { id: plan.id } })}>
          <Text style={groupFont.subtitle} numberOfLines={2} ellipsizeMode="tail">{plan.title}</Text>
          <Text style={groupFont.muted}>{plan.time} · {plan.location ?? plan.place.name}</Text>
          {plan.attendeeIds.length > 0 && <View style={[ui.row, ui.wrap]}>
            {friends.filter((friend) => plan.attendeeIds.includes(friend.id)).map((friend) => <InviteeTag key={friend.id} friend={friend} />)}
          </View>}
        </Pressable>
        {plan.invitePending && <PlanInviteActions accept={() => acceptPlanInvite(plan.id)} decline={() => removePlan(plan.id)} />}
      </View>
    ))}
    <View style={styles.calendarSpacing}>
      <CalendarGrid selected={selected} choose={setSelected} planCounts={planCounts} />
    </View>
    {dialog === "name" && <TextDialog placeholder={group.name === "New Group" ? "Name your new group" : "Group name"}
      initial={group.name}
      save={(name) => renameGroup(id, name)} close={() => setDialog(undefined)} />}
    {isGroupCalendar && dialog === "invite" && <InviteDialog selected={group.memberIds} statusFor={inviteStatus}
      invite={(friendId) => inviteToGroup(id, friendId)} close={() => setDialog(undefined)} />}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  members: { flexShrink: 1 },
  calendarSpacing: { marginTop: spacing.xl },
  dayRow: { marginTop: spacing.xl },
  planDetails: { gap: spacing.sm },
  emptyDay: { alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
  emptyMessage: { color: colors.textSecondary, textAlign: "center" },
  sparks: { flexDirection: "row", alignItems: "center" },
  sparkUpper: { marginBottom: spacing.xl, marginLeft: -spacing.sm },
  dayHeading: { color: colors.primaryDark },
});
