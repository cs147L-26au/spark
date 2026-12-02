import { Button } from "../../../../components/Button";
import { Icon } from "../../../../components/Icon";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import type { AttendeeResponse } from "../../../../data/plans";
import { SOLO_GROUP } from "../../../../data/friends";
import { useApp } from "../../../../state/AppStore";
import { colors, dangerColors, font, radius, shadow, spacing } from "../../../../theme";
import { ConfirmPanel, groupFont, dateFromKey, GroupsScreen, GroupsTitle, InviteDialog, InviteeTag, InviteFriendButton, InviteStatus, PlaceTile, PlanInviteActions, ui, useGroupPlans, useGroups } from "../_layout";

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
  const { plans, acceptPlanInvite, removePlan, updatePlanDetails } = useGroupPlans();
  const [inviting, setInviting] = useState(false);
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const [decliningPlan, setDecliningPlan] = useState(false);
  const plan = plans.find((entry) => entry.id === id);
  const [notes, setNotes] = useState(plan?.notes ?? "");
  const group = groups.find((entry) => entry.id === plan?.groupId);
  if (!plan || !group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Plan unavailable.</Text></GroupsScreen>;

  const attendees = friends.filter((friend) => plan.attendeeIds.includes(friend.id));
  const canEdit = !plan.invitePending;
  const placeName = plan.location ?? plan.place.name;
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
    )}>{plan.title} at {placeName}</GroupsTitle>
    <View style={styles.schedule}>
      <View style={styles.scheduleRow}>
        <Icon name="calendar" size={18} color={colors.textSecondary} />
        <Text style={styles.scheduleText}>{dateLabel}</Text>
      </View>
      <View style={styles.scheduleRow}>
        <Icon name="clock" size={18} color={colors.textSecondary} />
        <Text style={styles.scheduleText}>{plan.time}</Text>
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
          {plan.invitePending && <PlanInviteActions accept={() => acceptPlanInvite(id)} decline={() => setDecliningPlan(true)} />}
        </View>
      </View>
    </View>}
    <View style={styles.detailSection}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>Notes</Text>
      <View style={[ui.card, styles.raisedCard, styles.detailCard]}>
        {canEdit ? (
          <TextInput accessibilityLabel="Notes" value={notes} onChangeText={setNotes} multiline
            placeholder="Anything to remember?" placeholderTextColor={colors.textMuted}
            style={[groupFont.body, styles.notesInput]} />
        ) : (
          <Text style={plan.notes ? groupFont.body : groupFont.muted}>{plan.notes || "No notes yet."}</Text>
        )}
      </View>
    </View>
    <View style={styles.planActions}>
      {canEdit && <Button label="Remove plan" variant="secondary"
        style={[styles.planAction, styles.removePlanAction]} onPress={() => setConfirmingRemoval(true)} />}
      <Button label="Save"
        style={[styles.planAction, !canEdit && styles.singlePlanAction]} onPress={() => {
          if (canEdit && notes !== plan.notes) updatePlanDetails(id, { notes });
          returnToCalendar();
        }} />
    </View>
    {canEdit && confirmingRemoval && <ConfirmPanel title="Remove this plan?" message="It'll come off your calendar."
      confirmLabel="Yes, remove" close={() => setConfirmingRemoval(false)} onConfirm={() => {
        removePlan(id);
        returnToCalendar();
      }} />}
    {plan.invitePending && decliningPlan && <ConfirmPanel title="Decline this plan?" message="It'll come off your calendar."
      confirmLabel="Yes, decline" close={() => setDecliningPlan(false)} onConfirm={() => {
        removePlan(id);
        returnToCalendar();
      }} />}
    {canEdit && inviting && <InviteDialog selected={plan.attendeeIds}
      statusFor={(friendId) => plan.attendeeIds.includes(friendId) ? responseLabels[plan.attendeeResponses?.[friendId] ?? "invited"] : undefined}
      invite={(friendId) => inviteToPlan(id, friendId)} close={() => setInviting(false)} />}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  // Date and time sit right under the title, not in a card.
  schedule: { gap: spacing.xs },
  notesInput: { minHeight: spacing.xxl * 2, padding: 0, textAlignVertical: "top" },
  scheduleRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  scheduleText: { ...font.body, flex: 1, color: colors.text },
  detailSection: { gap: spacing.sm, marginTop: spacing.xs },
  raisedCard: { ...shadow.card, backgroundColor: colors.card, borderRadius: radius.lg },
  detailCard: { gap: spacing.md },
  sectionTitle: { ...font.title, fontWeight: "700", color: colors.text },
  detailValue: { flexShrink: 1 },
  attendeeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  attendeeDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.sm },
  planActions: { flexDirection: "row", justifyContent: "center", gap: spacing.md, marginTop: spacing.sm },
  planAction: { flex: 1 },
  removePlanAction: { backgroundColor: dangerColors.tint, borderColor: dangerColors.border },
  singlePlanAction: { flexGrow: 0, flexBasis: "60%" },
});
