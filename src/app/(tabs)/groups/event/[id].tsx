import { Button } from "../../../../components/Button";
import { Icon } from "../../../../components/Icon";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import type { AttendeeResponse } from "../../../../data/plans";
import { SOLO_GROUP } from "../../../../data/friends";
import { useApp } from "../../../../state/AppStore";
import { colors, dangerColors, eventColors, font, radius, shadow, spacing, type EventColor } from "../../../../theme";
import { PopupActions } from "../../../../components/PopupActions";
import { groupFont, dateFromKey, GroupsScreen, GroupsTitle, InviteDialog, InviteeTag, InviteFriendButton, InviteStatus, Panel, PlaceTile, PlanInviteActions, ui, useGroupPlans, useGroups } from "../_layout";

const responseLabels: Record<AttendeeResponse, string> = {
  invited: "Invited",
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
  const summaryColor = plan.color && Object.prototype.hasOwnProperty.call(eventColors, plan.color)
    ? eventColors[plan.color as EventColor]
    : colors.primaryTint;
  const dateLabel = dateFromKey(plan.date).toLocaleDateString("en-US", {
    weekday: "long", month: "long", day: "numeric", year: "numeric",
  });
  const returnToCalendar = () => router.dismissTo({
    pathname: "/groups/calendar/[id]", params: { id: group.id, date: plan.date },
  });

  return <GroupsScreen back={group.name} onBack={added ? returnToCalendar : undefined}>
    <GroupsTitle action={canEdit && (
      <Button size="compact" variant="secondary" label="Edit plan" onPress={() =>
        router.push({ pathname: "/groups/builder", params: { id: group.id, planId: plan.id, added } })} />
    )}>Plan Details</GroupsTitle>
    <View style={[ui.card, styles.summary, { backgroundColor: summaryColor }]}>
      <Text style={styles.planTitle} numberOfLines={2} ellipsizeMode="tail">{plan.title}</Text>
      <View style={styles.schedule}>
        <View style={styles.scheduleRow}>
          <Icon name="calendar" size={18} color={colors.primaryDark} />
          <Text style={styles.scheduleText}>{dateLabel}</Text>
        </View>
        <View style={styles.scheduleRow}>
          <Icon name="clock" size={18} color={colors.primaryDark} />
          <Text style={styles.scheduleText}>{plan.time}</Text>
        </View>
      </View>
    </View>
    <View style={styles.detailSection}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Location</Text>
      <View style={styles.raisedCard}>
        {plan.location ? <View style={ui.card}>
          <Text style={groupFont.body}>{plan.location}</Text>
        </View> : <PlaceTile space={plan.place} detail />}
      </View>
    </View>
    {plan.groupId !== SOLO_GROUP && <View style={styles.detailSection}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Who's joining?</Text>
      <View style={styles.raisedCard}>
        <View style={[ui.card, styles.detailCard, plan.invitePending && ui.planInviteCard]}>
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
        </View>
      </View>
    </View>}
    <View style={styles.detailSection}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Notes</Text>
      <View style={[ui.card, styles.raisedCard, styles.detailCard]}>
        <Text style={plan.notes ? groupFont.body : groupFont.muted}>{plan.notes || "No notes yet."}</Text>
      </View>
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
  summary: { ...shadow.card, padding: spacing.xl, gap: spacing.md },
  planTitle: { ...font.h2, color: colors.text },
  schedule: { backgroundColor: colors.card, borderRadius: radius.md, gap: spacing.sm, padding: spacing.md },
  scheduleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  scheduleText: { ...font.body, flex: 1, color: colors.text },
  detailSection: { gap: spacing.sm, marginTop: spacing.xs },
  raisedCard: { ...shadow.card, backgroundColor: colors.card, borderRadius: radius.lg },
  detailCard: { gap: spacing.md },
  sectionTitle: { ...font.title, fontWeight: "700", color: colors.text },
  detailValue: { flexShrink: 1 },
  confirmHint: { ...groupFont.muted },
  attendeeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  attendeeDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.sm },
  planActions: { flexDirection: "row", justifyContent: "center", gap: spacing.md, marginTop: spacing.sm },
  planAction: { flex: 1 },
  removePlanAction: { backgroundColor: dangerColors.tint, borderColor: dangerColors.border },
  singlePlanAction: { flexGrow: 0, flexBasis: "60%" },
});
