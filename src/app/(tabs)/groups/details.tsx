import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Button } from "../../../components/Button";
import { Icon } from "../../../components/Icon";
import { SparkMark } from "../../../components/Logo";
import { MOOD_TYPES, PLAN_MOOD_CHOICES, PLAN_TIME_CHOICES, planSchedule, type PlanInput } from "../../../data/plans";
import { useApp } from "../../../state/AppStore";
import { colors, spacing } from "../../../theme";
import { GroupTag, groupFont, dateFromKey, GroupsScreen, GroupsTitle, InviteeTag, Pager, PlaceTile, ui, useGroupPlans, useGroups } from "./_layout";

const PAGE_SIZE = 3;

function readDraft(value?: string): PlanInput | undefined {
  if (!value) return;
  try {
    const draft: PlanInput = JSON.parse(value);
    if (draft && Object.hasOwn(MOOD_TYPES, draft.mood) && Array.isArray(draft.attendeeIds)
      && typeof draft.groupId === "string" && typeof draft.date === "string"
      && (draft.joining === "Solo" || draft.joining === "Group")) return draft;
  } catch {
    return undefined;
  }
}

export default function PlanDetails() {
  const { draft, planId } = useLocalSearchParams<{ draft?: string; planId?: string }>();
  const router = useRouter();
  const { friends, generatePlan, isFavorite, addPlanToCalendar } = useApp();
  const { groups } = useGroups();
  const { plans, updatePlanDetails } = useGroupPlans();
  const plan = plans.find(({ id }) => id === planId);
  const input = planId ? (plan?.invitePending ? undefined : plan) : readDraft(draft);
  const [suggestions] = useState(() => {
    if (!input) return [];
    const matches = generatePlan(input);
    return plan ? [plan.place, ...matches.filter(({ id }) => id !== plan.placeId)] : matches;
  });
  const [page, setPage] = useState(0);
  const [selectedId, setSelected] = useState(plan?.location ? undefined : plan?.placeId);
  const saved = useRef(false);
  const selected = suggestions.find(({ id }) => id === selectedId);
  const count = Math.ceil(suggestions.length / PAGE_SIZE);

  if (!input || !groups.some(({ id }) => id === input.groupId)) {
    return <GroupsScreen back="Plan Details"><Text style={groupFont.body}>Plan details unavailable.</Text></GroupsScreen>;
  }
  const attendees = friends.filter(({ id }) => input.attendeeIds.includes(id));
  const { timeOfDay } = planSchedule(input);

  return <GroupsScreen back="Plan Details" footer={count > 0 && <View style={styles.footer}>
    <Button label={plan ? "Confirm changes?" : "Add to group"} variant="primary" disabled={!selected} onPress={() => {
      if (!selected || saved.current) return;
      saved.current = true;
      if (plan) {
        updatePlanDetails(plan.id, { place: selected, placeId: selected.id, location: undefined });
        router.back();
        return;
      }
      const id = addPlanToCalendar(input, selected);
      router.replace({ pathname: "/groups/event/[id]", params: { id, added: "1" } });
    }} />
    {plan && <Text style={styles.confirmHint}>Other attendees will be notified.</Text>}
  </View>}>
    <GroupsTitle>{plan ? "Choose a location" : "Let's make some plans!"}</GroupsTitle>
    <View style={[ui.card, styles.summary]}>
      <View style={ui.row}>
        <Icon name="calendar" size={18} color={colors.primaryDark} />
        <Text style={groupFont.subtitle}>{dateFromKey(input.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</Text>
      </View>
      <View style={[ui.row, ui.wrap]}>
        <GroupTag label={timeOfDay} emoji={PLAN_TIME_CHOICES.find(([label]) => label === timeOfDay)?.[1]} prominent />
        <GroupTag label={input.mood} emoji={PLAN_MOOD_CHOICES.find(([label]) => label === input.mood)?.[1]} prominent />
        <GroupTag label={input.joining} emoji={input.joining === "Group" ? "👥" : "👤"} prominent />
      </View>
      {attendees.length > 0 && <View style={[ui.row, ui.wrap, styles.attendees]}>
        {attendees.map((friend) => <InviteeTag key={friend.id} friend={friend} />)}
      </View>}
    </View>
    {suggestions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((space) => (
      <PlaceTile key={space.id} space={space} selected={space.id === selectedId}
        favorite={isFavorite(space.id)} onPress={() => setSelected(space.id)} />
    ))}
    {count > 1 && <Pager page={page} count={count} onChange={setPage} />}
    {!count && <View style={[ui.card, ui.tealSurface, styles.emptyPlaces]}>
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants"><SparkMark size={64} /></View>
      <Text style={groupFont.subtitle}>No places match this plan yet.</Text>
      {!plan && <Text style={groupFont.muted}>Go back and try a different activity.</Text>}
    </View>}
  </GroupsScreen>;
}

const styles = StyleSheet.create({
  summary: { gap: spacing.md },
  attendees: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border, paddingTop: spacing.md },
  emptyPlaces: { alignItems: "center", paddingVertical: spacing.xl },
  footer: { gap: spacing.sm },
  confirmHint: { ...groupFont.faint, textAlign: "center" },
});
