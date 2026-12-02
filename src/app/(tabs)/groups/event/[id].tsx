import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SparkMark } from "../../../../components/Logo";
import type { AttendeeResponse } from "../../../../data/plans";
import { useApp } from "../../../../state/AppStore";
import { colors, radius, spacing } from "../../../../theme";
import { groupFont, CalendarGrid, CenteredAction, dateFromKey, EditButton, GroupsScreen, GroupsTitle, InviteDialog, InviteeTag, InviteFriendButton, InviteStatus, Panel, Pill, PlaceTile, PlanInviteActions, ui, useGroupPlans, useGroups } from "../_layout";

type PlanDraft = { kind: "summary"; title: string; date: string; time: string } | { kind: "notes"; notes: string };

const responseLabels: Record<AttendeeResponse, string> = {
  invited: "Invited!",
  accepted: "Attending 🙂",
  rejected: "Unavailable 🙁",
};

const wheelRowHeight = 44;
const hours = Array.from({ length: 12 }, (_, index) => String(index + 1));
const minutes = Array.from({ length: 60 }, (_, index) => String(index).padStart(2, "0"));
const periods = ["AM", "PM"];

function timeParts(value: string) {
  const match = /^(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)$/i.exec(value.trim());
  return match ? { hour: String(Number(match[1])), minute: match[2], period: match[3].toUpperCase() }
    : { hour: "12", minute: "00", period: "AM" };
}

function TimeWheel({ label, options, selected, choose }: {
  label: string; options: string[]; selected: string; choose: (value: string) => void;
}) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const initialOffset = useRef({ x: 0, y: options.indexOf(selected) * wheelRowHeight });

  return <ScrollView ref={scroll} accessibilityLabel={label} style={styles.wheel}
    contentContainerStyle={styles.wheelContent} contentOffset={initialOffset.current}
    nestedScrollEnabled snapToInterval={wheelRowHeight} decelerationRate="fast" showsVerticalScrollIndicator={false}
    scrollEventThrottle={16} onScroll={({ nativeEvent }) => {
      const index = Math.max(0, Math.min(options.length - 1, Math.round(nativeEvent.contentOffset.y / wheelRowHeight)));
      if (options[index] !== selected) choose(options[index]);
    }}>
    {options.map((option, index) => <Pressable key={option} accessibilityRole="button"
      accessibilityLabel={`${label}: ${option}`} accessibilityState={{ selected: option === selected }}
      onPress={() => {
        scroll.current?.scrollTo({ y: index * wheelRowHeight, animated: false });
        choose(option);
      }} style={[styles.wheelItem, option === selected && ui.selected]}>
      <Text style={option === selected ? [groupFont.captionLabel, ui.darkText] : groupFont.muted}>{option}</Text>
    </Pressable>)}
  </ScrollView>;
}

export default function PlanEvent() {
  const { id, added } = useLocalSearchParams<{ id: string; added?: string }>();
  const router = useRouter();
  const { friends, inviteToPlan } = useApp();
  const { groups } = useGroups();
  const { plans, updatePlanDetails, acceptPlanInvite, removePlan } = useGroupPlans();
  const [inviting, setInviting] = useState(false);
  const [confirmingRemoval, setConfirmingRemoval] = useState(false);
  const [draft, setDraft] = useState<PlanDraft>();
  const [choosingDate, setChoosingDate] = useState(false);
  const plan = plans.find((entry) => entry.id === id);
  const group = groups.find((entry) => entry.id === plan?.groupId);
  if (!plan || !group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Plan unavailable.</Text></GroupsScreen>;

  const location = plan.location ?? plan.place.name;
  const attendees = friends.filter((friend) => plan.attendeeIds.includes(friend.id));
  const editLocation = () => router.push({ pathname: "/groups/details", params: { planId: id } });
  const canEdit = !plan.invitePending;
  const valid = draft && (draft.kind === "notes" || !!draft.title.trim());
  const editSummary = (changes: Partial<Pick<Extract<PlanDraft, { kind: "summary" }>, "title" | "date">>) => {
    setDraft((current) => current?.kind === "summary" ? { ...current, ...changes } : current);
  };
  const updateTime = (part: keyof ReturnType<typeof timeParts>, value: string) => setDraft((current) => {
    if (current?.kind !== "summary") return current;
    const next = { ...timeParts(current.time), [part]: value };
    return { ...current, time: `${next.hour}:${next.minute} ${next.period}` };
  });
  const time = timeParts(draft?.kind === "summary" ? draft.time : plan.time);
  const returnToCalendar = () => router.dismissTo({
    pathname: "/groups/calendar/[id]", params: { id: group.id, date: plan.date },
  });

  return <GroupsScreen back={group.name} onBack={added ? returnToCalendar : undefined}>
    {draft && canEdit && <Panel closeLabel="Cancel edit" close={() => setDraft(undefined)} field={
      <Text accessibilityRole="header" style={ui.editDialogTitle}>{draft.kind === "notes" ? "Edit notes" : "Edit plan"}</Text>
    }>
      {draft.kind === "notes" ?
      <TextInput accessibilityLabel="Notes" autoFocus value={draft.notes}
        onChangeText={(notes) => setDraft({ kind: "notes", notes })} multiline
        style={[styles.input, styles.notes, ui.neutralSurface]} /> :
      <View style={styles.summaryFields}>
        <TextInput accessibilityLabel="Plan name" placeholder="Plan name" value={draft.title}
          onChangeText={(title) => editSummary({ title })} onFocus={() => setChoosingDate(false)}
          returnKeyType="done" style={styles.input} />
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: choosingDate }}
          onPress={() => {
            Keyboard.dismiss();
            setChoosingDate((current) => !current);
          }} style={[ui.row, styles.input, ui.blueSurface]}>
          <Text style={[groupFont.label, ui.darkText]}>Date</Text>
          <Text style={[groupFont.body, ui.flex]}>{dateFromKey(draft.date).toLocaleDateString("en-US", { dateStyle: "medium" })}</Text>
          <Text style={[groupFont.label, ui.darkText]}>{choosingDate ? "Hide" : "Change"}</Text>
        </Pressable>
        {choosingDate ? <CalendarGrid selected={draft.date} choose={(date) => {
          editSummary({ date });
          setChoosingDate(false);
        }} /> : <View style={[ui.card, ui.row, styles.timePicker]}>
          <TimeWheel label="Hour" options={hours} selected={time.hour} choose={(value) => updateTime("hour", value)} />
          <Text style={groupFont.label}>:</Text>
          <TimeWheel label="Minute" options={minutes} selected={time.minute} choose={(value) => updateTime("minute", value)} />
          <TimeWheel label="AM or PM" options={periods} selected={time.period} choose={(value) => updateTime("period", value)} />
        </View>}
      </View>}
      <CenteredAction label="Confirm changes?" primary
        disabled={!valid}
        onPress={() => {
          if (!valid) return;
          updatePlanDetails(id, draft.kind === "notes" ? { notes: draft.notes } : {
            title: draft.title.trim(), date: draft.date, time: draft.time,
          });
          setDraft(undefined);
        }} />
      <Text style={styles.confirmHint}>Other attendees will be notified.</Text>
    </Panel>}
    <GroupsTitle>Plan Details</GroupsTitle>
    <View style={[ui.card, ui.blueSurface, canEdit && ui.editableContent]}>
      <View style={styles.summaryFields}>
        <Text style={groupFont.section}>{plan.title}</Text>
        <Text style={groupFont.muted}>{dateFromKey(plan.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {plan.time}</Text>
      </View>
      {canEdit && <View style={ui.cornerEdit}><EditButton label="Edit plan name, date, and time" onPress={() => {
        setChoosingDate(false);
        setDraft({ kind: "summary", title: plan.title, date: plan.date, time: plan.time });
      }} /></View>}
    </View>
    {plan.location ? <View style={[ui.card, canEdit && ui.editableContent]}>
      <Text style={groupFont.body}>{location}</Text>
      {canEdit && <View style={ui.cornerEdit}><EditButton label="Edit location" onPress={editLocation} /></View>}
    </View> : <PlaceTile space={plan.place} detail onEdit={canEdit ? editLocation : undefined} />}
    <View style={[ui.card, plan.invitePending && ui.planInviteCard]}>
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
    </View>
    <View style={[ui.card, ui.neutralSurface, canEdit && ui.editableContent]}>
      <Text style={groupFont.label}>My notes</Text>
      {canEdit && <View style={ui.cornerEdit}><EditButton label="Edit notes" onPress={() => setDraft({ kind: "notes", notes: plan.notes })} /></View>}
      <Text style={plan.notes ? groupFont.body : groupFont.muted}>{plan.notes || "No notes yet."}</Text>
    </View>
    {canEdit && <View style={styles.removeAction}>
      <View style={styles.removeSparks} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <SparkMark size={128} />
        <View style={styles.upperLeftSpark}><SparkMark size={32} /></View>
        <View style={styles.upperRightSpark}><SparkMark size={40} /></View>
        <View style={styles.lowerLeftSpark}><SparkMark size={40} /></View>
        <View style={styles.lowerRightSpark}><SparkMark size={32} /></View>
      </View>
      <Pill label="Remove Plan" onPress={() => setConfirmingRemoval(true)} />
    </View>}
    {canEdit && confirmingRemoval && <Panel close={() => setConfirmingRemoval(false)}>
      <CenteredAction label="Remove Plan" onPress={() => {
        setConfirmingRemoval(false);
        removePlan(id);
        returnToCalendar();
      }} />
      <Text style={styles.confirmHint}>Would you like to remove this plan?</Text>
    </Panel>}
    {canEdit && inviting && <InviteDialog selected={plan.attendeeIds}
      statusFor={(friendId) => plan.attendeeIds.includes(friendId) ? responseLabels[plan.attendeeResponses?.[friendId] ?? "invited"] : undefined}
      invite={(friendId) => inviteToPlan(id, friendId)} close={() => setInviting(false)} />}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  summaryFields: { gap: spacing.sm },
  timePicker: { padding: spacing.sm },
  input: { ...groupFont.body, minHeight: 50, padding: spacing.md, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md },
  notes: { minHeight: 88, textAlignVertical: "top" },
  wheel: { flex: 1, height: wheelRowHeight * 3 },
  wheelContent: { paddingVertical: wheelRowHeight },
  wheelItem: { height: wheelRowHeight, alignItems: "center", justifyContent: "center", borderRadius: radius.md,
    borderWidth: 1, borderColor: "transparent" },
  detailValue: { flexShrink: 1 },
  confirmHint: { ...groupFont.faint, color: colors.textMuted, textAlign: "center" },
  attendeeRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  attendeeDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.sm },
  removeAction: { alignItems: "center", gap: spacing.md, paddingVertical: spacing.lg },
  removeSparks: { width: 224, maxWidth: "100%", position: "relative", alignItems: "center" },
  upperLeftSpark: { position: "absolute", top: spacing.sm, left: spacing.lg },
  upperRightSpark: { position: "absolute", top: 0, right: spacing.md },
  lowerLeftSpark: { position: "absolute", bottom: spacing.sm, left: 0 },
  lowerRightSpark: { position: "absolute", bottom: spacing.md, right: 0 },
});
