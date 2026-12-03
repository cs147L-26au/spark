import { Button } from "../../../../components/Button";
import { Bounceable } from "../../../../components/Bounceable";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { EditableTitle } from "../../../../components/EditableTitle";
import { SOLO_GROUP } from "../../../../data/friends";
import { DEMO_DATE, parseTime, type Plan } from "../../../../data/plans";
import { useApp } from "../../../../state/AppStore";
import { colors, eventColors, spacing, type EventColor } from "../../../../theme";
import { ConfirmPanel, groupFont, CalendarGrid, dateFromKey, EditButton, GroupMembers, GroupsScreen, InviteDialog, InviteeTag, PlanInviteActions, ui, useGroupPlans, useGroups } from "../_layout";

function planStartMinutes(plan: Plan): number {
  return parseTime(plan.startTime ?? "") ?? parseTime(plan.time) ?? 24 * 60;
}

export default function CalendarScreen() {
  const { id, date } = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { friends } = useApp();
  const { groups, renameGroup, inviteToGroup, sentGroupInvites } = useGroups();
  const { plans, acceptPlanInvite, removePlan } = useGroupPlans();
  const group = groups.find((entry) => entry.id === id);
  const [selected, setSelected] = useState(date ?? DEMO_DATE);
  const [dialog, setDialog] = useState<"invite">();
  const [decliningPlan, setDecliningPlan] = useState<string>();
  useEffect(() => { if (date) setSelected(date); }, [date]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Group unavailable.</Text></GroupsScreen>;
  const isGroupCalendar = group.id !== SOLO_GROUP;
  function inviteStatus(friendId: string) {
    if (group?.memberIds.includes(friendId)) return "Joined";
    const response = sentGroupInvites[id]?.[friendId];
    if (response === "declined") return "Declined";
    if (response === "invited") return "Invited";
  }
  const groupPlans = plans.filter((plan) => plan.groupId === group.id);
  const dayPlans = groupPlans
    .filter((plan) => plan.date === selected)
    .sort((a, b) => planStartMinutes(a) - planStartMinutes(b));
  const planCounts = new Map<string, number>();
  const dayColors = new Map<string, string>();
  for (const plan of groupPlans) {
    planCounts.set(plan.date, (planCounts.get(plan.date) ?? 0) + 1);
    // First event of the day sets the circle color; plans without a color use blue.
    if (!dayColors.has(plan.date)) {
      dayColors.set(plan.date, plan.color && plan.color in eventColors ? eventColors[plan.color as EventColor] : eventColors.blue);
    }
  }
  return <GroupsScreen back="My Groups">
    <EditableTitle value={group.name} onSave={(name) => renameGroup(id, name)}
      placeholder="What's your group called?" emptyMessage="Your group needs a name. Type one to continue."
      style={[groupFont.title, ui.groupTitle]}
      edit={(start) => <EditButton label="Rename group" onPress={start} />} />
    {!!group.description && <Text style={[groupFont.muted, styles.description]}>{group.description}</Text>}
    {isGroupCalendar && <View style={ui.row}>
      <View style={styles.members}><GroupMembers memberIds={group.memberIds} friends={friends} /></View>
      <Button size="compact" label="Add friends" variant="secondary" trailingIcon="plus" onPress={() => setDialog("invite")} />
    </View>}
    <View style={styles.calendarSpacing}>
      <CalendarGrid selected={selected} choose={setSelected} planCounts={planCounts} dayColors={dayColors} />
    </View>
    <View style={[ui.row, styles.dayRow]}>
      <Text accessibilityRole="header" style={[groupFont.subtitle, ui.flex, styles.dayHeading]}>{dateFromKey(selected).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</Text>
      <Button size="compact" label="New plan" variant="secondary" trailingIcon="plus" onPress={() => router.push({ pathname: "/groups/builder", params: { id, date: selected } })} />
    </View>
    {dayPlans.length === 0 && <View style={[ui.card, ui.tealSurface, styles.emptyDay]}>
      <Text style={[groupFont.body, styles.emptyMessage]}>No plans yet. Make a new plan to get started!</Text>
    </View>}
    {dayPlans.map((plan) => (
      <View key={plan.id} style={[ui.card, plan.invitePending ? ui.planInviteCard : ui.blueSurface,
        !plan.invitePending && plan.color && plan.color in eventColors && { backgroundColor: eventColors[plan.color as EventColor] }]}>
        <Bounceable accessibilityLabel={plan.title} scaleTo={0.98} style={styles.planDetails}
          onPress={() => router.push({ pathname: "/groups/event/[id]", params: { id: plan.id } })}>
          <Text style={groupFont.subtitle} numberOfLines={2} ellipsizeMode="tail">{plan.title}</Text>
          <Text style={groupFont.muted}>{plan.time} · {plan.location ?? plan.place.name}</Text>
          {plan.attendeeIds.length > 0 && <View style={[ui.row, ui.wrap]}>
            {friends.filter((friend) => plan.attendeeIds.includes(friend.id)).map((friend) => <InviteeTag key={friend.id} friend={friend} />)}
          </View>}
        </Bounceable>
        {plan.invitePending && <PlanInviteActions accept={() => acceptPlanInvite(plan.id)} decline={() => setDecliningPlan(plan.id)} />}
      </View>
    ))}
    {decliningPlan && <ConfirmPanel title="Decline this plan?" message="It'll come off your calendar."
      confirmLabel="Yes, decline" close={() => setDecliningPlan(undefined)} onConfirm={() => removePlan(decliningPlan)} />}
    {isGroupCalendar && dialog === "invite" && <InviteDialog selected={group.memberIds} statusFor={inviteStatus}
      invite={(friendId) => inviteToGroup(id, friendId)} close={() => setDialog(undefined)} />}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  members: { flexShrink: 1 },
  description: { marginTop: spacing.xs },
  calendarSpacing: { marginTop: spacing.sm },
  dayRow: { marginTop: spacing.md },
  planDetails: { gap: spacing.sm },
  emptyDay: { alignItems: "center", gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.lg },
  emptyMessage: { color: colors.textSecondary, textAlign: "center" },
  dayHeading: { color: colors.primaryDark },
});
