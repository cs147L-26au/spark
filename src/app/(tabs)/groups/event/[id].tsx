import { Button } from "../../../../components/Button";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { AttendeeResponse } from "../../../../data/plans";
import { SOLO_GROUP } from "../../../../data/friends";
import { useApp } from "../../../../state/AppStore";
import { colors, dangerColors, spacing } from "../../../../theme";
import { PopupActions } from "../../../../components/PopupActions";
import { groupFont, dateFromKey, GroupsScreen, GroupsTitle, InviteDialog, InviteeTag, InviteFriendButton, InviteStatus, Panel, PlaceTile, PlanInviteActions, ui, useGroupPlans, useGroups } from "../_layout";

const responseLabels: Record<AttendeeResponse, string> = {
  invited: "Invited!",
  accepted: "Attending 🙂",
  rejected: "Unavailable 🙁",
};

export default function PlanEvent() {
  const { id, added } = useLocalSearchParams<{ id: string; added?: string }>();
  const router = useRouter();
  const { friends, inviteToPlan } = useApp();
  const { groups } = useGroups();
  const { plans, acceptPlanInvite, removePlan } = useGroupPlans();
  const [inviting, setInviting] = useState(false);
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const plan = plans.find((entry) => entry.id === id);
  const group = groups.find((entry) => entry.id === plan?.groupId);
  if (!plan || !group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Plan unavailable.</Text></GroupsScreen>;

  const attendees = friends.filter((friend) => plan.attendeeIds.includes(friend.id));
  const canEdit = !plan.invitePending;
  const returnToCalendar = () => router.dismissTo({
    pathname: "/groups/calendar/[id]", params: { id: group.id, date: plan.date },
  });

  return <GroupsScreen back={group.name} onBack={added ? returnToCalendar : undefined}>
    <GroupsTitle action={canEdit && (
      <Button size="compact" variant="secondary" label="Edit plan" onPress={() =>
        router.push({ pathname: "/groups/builder", params: { id: group.id, planId: plan.id, added } })} />
    )}>Plan Details</GroupsTitle>
    <View style={[ui.card, ui.blueSurface]}>
      <View style={styles.summaryFields}>
        <Text style={groupFont.section} numberOfLines={2} ellipsizeMode="tail">{plan.title}</Text>
        <Text style={groupFont.muted}>{dateFromKey(plan.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {plan.time}</Text>
      </View>
    </View>
    {plan.location ? <View style={ui.card}>
      <Text style={groupFont.body}>{plan.location}</Text>
    </View> : <PlaceTile space={plan.place} detail />}
    {plan.groupId !== SOLO_GROUP && <View style={[ui.card, plan.invitePending && ui.planInviteCard]}>
      <Text style={groupFont.label}>Who's joining?</Text>
      {attendees.map((friend, index) => (
        <View key={friend.id} style={[styles.attendeeRow, index > 0 && styles.attendeeDivider]}>
          <View style={styles.detailValue}><InviteeTag friend={friend} /></View>
          <InviteStatus label={responseLabels[plan.attendeeResponses?.[friend.id] ?? "invited"]} />
        </View>
      ))}
      {canEdit && <InviteFriendButton onPress={() => setInviting(true)} />}
      {plan.invitePending && <PlanInviteActions accept={() => acceptPlanInvite(id)} decline={() => {
        removePlan(id);
        returnToCalendar();
      }} />}
    </View>}
    <View style={[ui.card, ui.neutralSurface]}>
      <Text style={groupFont.label}>Notes</Text>
      <Text style={plan.notes ? groupFont.body : groupFont.muted}>{plan.notes || "No notes yet."}</Text>
    </View>
    <View style={styles.planActions}>
      <Button label="Return to group"
        style={[styles.planAction, !canEdit && styles.singlePlanAction]} onPress={returnToCalendar} />
      {canEdit && <Button label="Remove plan" variant="secondary"
        style={[styles.planAction, styles.removePlanAction]} onPress={() => setConfirmingRemoval(true)} />}
    </View>
    {canEdit && confirmingRemoval && <Panel title="Remove this plan?" close={() => setConfirmingRemoval(false)}>
      <Text style={styles.confirmHint}>It'll come off your calendar.</Text>
      <PopupActions>
        <Button size="compact" label="Cancel" variant="secondary" onPress={() => setConfirmingRemoval(false)} />
        <Button size="compact" label="Yes, remove" onPress={() => {
          setConfirmingRemoval(false);
          removePlan(id);
          returnToCalendar();
        }} />
      </PopupActions>
    </Panel>}
    {canEdit && inviting && <InviteDialog selected={plan.attendeeIds}
      statusFor={(friendId) => plan.attendeeIds.includes(friendId) ? responseLabels[plan.attendeeResponses?.[friendId] ?? "invited"] : undefined}
      invite={(friendId) => inviteToPlan(id, friendId)} close={() => setInviting(false)} />}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  summaryFields: { gap: spacing.sm },
  detailValue: { flexShrink: 1 },
  confirmHint: { ...groupFont.muted },
  attendeeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  attendeeDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.sm },
  planActions: { flexDirection: "row", justifyContent: "center", gap: spacing.md, marginTop: spacing.sm },
  planAction: { flex: 1 },
  removePlanAction: { backgroundColor: dangerColors.tint, borderColor: dangerColors.border },
  singlePlanAction: { flexGrow: 0, flexBasis: "60%" },
});
