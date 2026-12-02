import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../components/Button";
import { Bounceable } from "../../../components/Bounceable";
import { FieldError } from "../../../components/FieldError";
import { Icon, type IconName } from "../../../components/Icon";
import { ListCard, ListRow } from "../../../components/ListRow";
import { PopupActions } from "../../../components/PopupActions";
import { ClockTimePicker } from "../../../components/ClockTimePicker";
import { PlaceSearchField } from "../../../components/PlaceSearchField";
import { SpaceCard } from "../../../components/SpaceCard";
import { SELF, SOLO_GROUP } from "../../../data/friends";
import { SECTION_PREVIEW } from "../../../data/homeSections";
import {
  DEMO_DATE, EXTERNAL_CALENDARS, MOOD_LABELS, PLAN_MOOD_CHOICES, REPEAT_OPTIONS, TIME_ZONES, formatTime, parseTime, planSchedule,
  type ExternalCalendar, type Mood, type PlanInput, type PlanRepeat,
} from "../../../data/plans";
import type { Space } from "../../../data/spaces";
import { useApp } from "../../../state/AppStore";
import { colors, dangerColors, eventColors, font, radius, shadowSpace, spacing, type EventColor } from "../../../theme";
import {
  groupFont, CalendarGrid, dateFromKey, GroupsScreen, GroupsTitle, Panel, TextDialog, ui, useGroupPlans, useGroups,
} from "./_layout";

type Picker = "date" | "start" | "end" | "zone" | "repeat" | "activity" | "place";

const DEFAULT_START = 10 * 60; // 10:00 AM, in minutes after midnight
const ONE_HOUR = 60;
const LAST_MINUTE = 24 * 60 - 1;

const moodIcons: Record<Mood, IconName> = {
  Work: "reading",
  Creative: "image",
  Exercise: "basketball",
  Meal: "cooking",
  Party: "dance",
  Other: "sparkle",
};

function deviceZone(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TIME_ZONES.some(([id]) => id === zone)) return zone;
  } catch {
    // Fall through to the default.
  }
  return TIME_ZONES[0][0];
}

/**
 * Calendar-style plan builder: name, when, moods, where, color, description,
 * and sync. Everyone in the group is assumed to join, so there's no invite step.
 */
export default function PlanBuilder() {
  const params = useLocalSearchParams<{ id: string; date?: string; planId?: string; added?: string }>();
  const router = useRouter();
  const { spaces, generatePlan, addPlanToCalendar } = useApp();
  const { groups } = useGroups();
  const { plans, updatePlanDetails } = useGroupPlans();
  const group = groups.find(({ id }) => params.id === id);
  const plan = plans.find(({ id, groupId, invitePending }) =>
    id === params.planId && groupId === params.id && !invitePending);

  const initialStart = plan ? parseTime(plan.time) ?? DEFAULT_START : DEFAULT_START;
  const initialEnd = plan?.endTime ?? formatTime(Math.min(initialStart + ONE_HOUR, LAST_MINUTE));
  const [title, setTitle] = useState(plan?.title ?? "");
  const [date, setDate] = useState(plan?.date ?? params.date ?? DEMO_DATE);
  const [start, setStart] = useState(formatTime(initialStart));
  const [end, setEnd] = useState(initialEnd);
  /** Time being edited in the clock popup (minutes after midnight). */
  const [draftTime, setDraftTime] = useState(DEFAULT_START);
  const [zone, setZone] = useState(plan?.timeZone ?? deviceZone);
  const [repeat, setRepeat] = useState<PlanRepeat>(plan?.repeat ?? "none");
  const [place, setPlace] = useState(plan?.place);
  const [location, setLocation] = useState(plan?.location);
  const [color, setColor] = useState<EventColor>(
    plan?.color && Object.prototype.hasOwnProperty.call(eventColors, plan.color) ? plan.color as EventColor : "blue",
  );
  const [description, setDescription] = useState(plan?.notes ?? "");
  const [moods, setMoods] = useState<Mood[]>(plan?.moods ?? (plan ? [plan.mood] : []));
  const [activity, setActivity] = useState(plan?.activity ?? "");
  const [syncTo, setSyncTo] = useState<ExternalCalendar[]>(plan?.syncTo ?? []);
  const [addedTo, setAddedTo] = useState<string>();
  const [picker, setPicker] = useState<Picker>();
  const [showError, setShowError] = useState(false);

  const toggleMood = (value: Mood) => setMoods((current) => current.includes(value)
    ? current.filter((entry) => entry !== value) : [...current, value]);

  const recommendedSpaces = useMemo(() => {
    const activityQuery = activity.trim().toLowerCase();
    const perMood = moods.map((mood) => {
      const ranked = generatePlan({ groupId: params.id, date, mood, joining: "Solo", attendeeIds: [] });
      if (mood !== "Other") return ranked;
      return ranked.filter(({ name, type, description, tags }) =>
        [name, type, description, ...tags.map(({ label }) => label)].some((value) =>
          value.toLowerCase().includes(activityQuery)));
    });
    // Give each mood a turn before showing a second result from the same mood.
    const seen = new Set<string>();
    const results: Space[] = [];
    const longest = Math.max(0, ...perMood.map((ranked) => ranked.length));
    for (let index = 0; index < longest && results.length < SECTION_PREVIEW; index++) {
      for (const ranked of perMood) {
        const space = ranked[index];
        if (!space || seen.has(space.id)) continue;
        results.push(space);
        seen.add(space.id);
        if (results.length === SECTION_PREVIEW) break;
      }
    }
    return results;
  }, [activity, date, generatePlan, moods, params.id]);

  const locationOptions = useMemo(() => {
    const seen = new Set<string>();
    return [...recommendedSpaces, ...spaces].filter(({ id }) => !seen.has(id) && !!seen.add(id));
  }, [recommendedSpaces, spaces]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Group unavailable.</Text></GroupsScreen>;
  if (params.planId && !plan) return <GroupsScreen back={group.name}><Text style={groupFont.body}>Plan unavailable.</Text></GroupsScreen>;
  const returnToPlan = (planId: string) => router.dismissTo({
    pathname: "/groups/event/[id]", params: { id: planId, added: params.added },
  });
  // Everyone in the group joins the plan. The solo calendar is always just you.
  const attendeeIds = group.id === SOLO_GROUP ? [] : group.memberIds.filter((id) => id !== SELF);
  const joining: PlanInput["joining"] = attendeeIds.length ? "Group" : "Solo";
  // Everything but Notes and Add to other calendars is required.
  // When and Event color always have a value (sensible defaults).
  const fieldErrors = {
    name: !title.trim() ? "Give your plan a name." : undefined,
    place: !place ? "Pick where you're meeting." : undefined,
    mood: !moods.length ? "Pick at least one thing you're in the mood for." : undefined,
  };
  const missing = Object.values(fieldErrors).some(Boolean);
  // Errors show only after a save attempt, and each clears as soon as it's fixed.
  const errorFor = (field: keyof typeof fieldErrors) => showError ? fieldErrors[field] : undefined;

  const startMinutes = parseTime(start) ?? DEFAULT_START;
  const endMinutes = parseTime(end) ?? DEFAULT_START + ONE_HOUR;
  const endTooEarly = picker === "end" && draftTime <= startMinutes;

  function openTime(which: "start" | "end") {
    setDraftTime(which === "start" ? startMinutes : endMinutes);
    setPicker(which);
  }

  function saveTime() {
    if (picker === "start") {
      setStart(formatTime(draftTime));
      // Keep the end after the start, an hour later by default.
      if (endMinutes <= draftTime) setEnd(formatTime(Math.min(draftTime + ONE_HOUR, LAST_MINUTE)));
    } else if (picker === "end") {
      if (endTooEarly) return;
      setEnd(formatTime(draftTime));
    }
    setPicker(undefined);
  }

  function save() {
    if (!group || missing || !place) {
      setShowError(true);
      return;
    }
    const input: PlanInput = {
      groupId: group.id, date, mood: moods[0] ?? "Other", moods, joining, attendeeIds,
      activity: moods.includes("Other") ? activity : undefined,
      title: title.trim(), startTime: start, endTime: end, timeZone: zone, repeat, color,
      description: description.trim(), syncTo,
    };
    if (plan) {
      const scheduleChanged = start !== formatTime(initialStart) || end !== initialEnd;
      const schedule = planSchedule(input);
      updatePlanDetails(plan.id, {
        title: schedule.title, date, mood: input.mood, moods, activity: input.activity,
        time: scheduleChanged ? schedule.time : plan.time,
        timeOfDay: scheduleChanged ? schedule.timeOfDay : plan.timeOfDay,
        startTime: scheduleChanged ? start : plan.startTime,
        endTime: scheduleChanged ? end : plan.endTime,
        timeZone: zone, repeat, color, description: input.description, notes: description.trim(), syncTo,
        location, place, placeId: place.id,
      });
      returnToPlan(plan.id);
      return;
    }
    const id = addPlanToCalendar(input, place);
    router.replace({ pathname: "/groups/event/[id]", params: { id, added: "1" } });
  }

  const dateLabel = dateFromKey(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const zoneLabel = TIME_ZONES.find(([id]) => id === zone)?.[1] ?? zone;
  const repeatLabel = REPEAT_OPTIONS.find(([id]) => id === repeat)?.[1] ?? "Does not repeat";

  function pickPlace(next: Space | undefined) {
    if (!next) return;
    setPlace(next);
    setLocation(undefined);
    setPicker(undefined);
  }

  return <GroupsScreen back={plan ? "Plan details" : group.name} onBack={plan ? () => returnToPlan(plan.id) : undefined}>
    <GroupsTitle>Let's make some plans!</GroupsTitle>

    <Section error={errorFor("name")}>
      <View style={[styles.card, styles.titleCard, errorFor("name") && styles.errorBorder]}>
        <TextInput accessibilityLabel="Plan name" value={title} placeholder="What's the plan called?"
          placeholderTextColor={colors.textMuted} maxLength={60} returnKeyType="done"
          onChangeText={setTitle}
          cursorColor={colors.primary} selectionColor={colors.primary} style={styles.titleInput} />
      </View>
    </Section>

    <Section title="When's the plan?">
      <ListCard style={styles.card}>
        <ListRow first icon="calendar" label="Date" subtitle={dateLabel} chevron={false} onPress={() => setPicker("date")} />
        <ListRow icon="clock" label="Time" right={<View style={styles.timeRange}>
          <Button size="compact" label={start} variant="secondary" accessibilityLabel={`Starts at ${start}. Change start time`} onPress={() => openTime("start")} />
          <Text style={groupFont.muted}>to</Text>
          <Button size="compact" label={end} variant="secondary" accessibilityLabel={`Ends at ${end}. Change end time`} onPress={() => openTime("end")} />
        </View>} />
        <ListRow icon="globe" label="Time zone" subtitle={zoneLabel} chevron={false} onPress={() => setPicker("zone")} />
        <ListRow icon="repeat" label="Repeat" subtitle={repeatLabel} chevron={false} onPress={() => setPicker("repeat")} />
      </ListCard>
    </Section>

    <Section title="What are you in the mood for?" error={errorFor("mood")}>
      <View style={[styles.choiceGroup, errorFor("mood") && styles.errorBorder]}>
        {PLAN_MOOD_CHOICES.map(([value]) => {
          const selected = moods.includes(value);
          return (
            <Bounceable key={value} accessibilityLabel={MOOD_LABELS[value]} accessibilityState={{ selected }}
              style={[styles.moodCard, selected && styles.moodCardSelected]}
              onPress={() => value === "Other" && !selected ? setPicker("activity") : toggleMood(value)}>
              <View style={styles.moodCardTop}>
                <View style={styles.moodBadge}>
                  <Icon name={moodIcons[value]} size={20} />
                </View>
                {selected && <View style={styles.moodCheck}>
                  <Icon name="check" size={14} color={colors.textOnPrimary} />
                </View>}
              </View>
              <Text style={[styles.moodLabel, selected && styles.moodLabelSelected]}>{MOOD_LABELS[value]}</Text>
            </Bounceable>
          );
        })}
      </View>
      {moods.includes("Other") && !!activity && <Text style={groupFont.muted}>{activity}</Text>}
    </Section>

    <Section error={errorFor("place")}>
      <ListCard style={[styles.card, errorFor("place") && styles.errorBorder]}>
        <ListRow first icon="map-pin" label="Where's the plan?" subtitle={location ?? place?.name}
          onPress={() => setPicker("place")} />
      </ListCard>
    </Section>

    <Section title="Event color">
      <View style={styles.swatches} accessibilityRole="radiogroup">
        {(Object.keys(eventColors) as EventColor[]).map((key) => {
          const active = key === color;
          return <Pressable key={key} accessibilityRole="radio" accessibilityLabel={key}
            accessibilityState={{ selected: active }} hitSlop={spacing.xs} onPress={() => setColor(key)}
            style={({ pressed }) => [styles.swatchRing, active && styles.swatchRingActive, pressed && ui.pressed]}>
            <View style={[styles.swatch, { backgroundColor: eventColors[key] }]}>
              {active && <Icon name="check" size={16} />}
            </View>
          </Pressable>;
        })}
      </View>
    </Section>

    <Section title="Notes">
      <TextInput accessibilityLabel="Notes" value={description} onChangeText={setDescription}
        placeholder="Anything people should know?" placeholderTextColor={colors.textMuted} multiline
        cursorColor={colors.primary} selectionColor={colors.primary} style={[styles.card, styles.description]} />
    </Section>

    <Section title="Add to other calendars">
      <View style={styles.calendarButtons}>
        {EXTERNAL_CALENDARS.map(([id, label]) => {
          const selected = syncTo.includes(id);
          return (
            <Bounceable key={id} accessibilityLabel={label} accessibilityState={{ selected }}
              style={[styles.calendarButton, selected && styles.calendarSelected]} scaleTo={0.98}
              onPress={() => {
                // Remember the selection for the prototype confirmation.
                setSyncTo((current) => current.includes(id) ? current : [...current, id]);
                setAddedTo(label);
              }}>
              <CalendarBadge service={id} />
              <Text style={styles.calendarLabel}>{label}</Text>
              <View style={[styles.calendarAction, selected && styles.calendarActionSelected]}>
                <Icon name={selected ? "check" : "plus"} size={16}
                  color={selected ? colors.textOnPrimary : colors.primaryDark} />
              </View>
            </Bounceable>
          );
        })}
      </View>
    </Section>

    <View style={styles.saveArea}>
      {showError && missing && <FieldError message="Fill in the fields marked in red to save." />}
      <Button label={plan ? "Save changes" : "Save"} onPress={save} />
    </View>

    {addedTo && <Panel title={`${title.trim() || "Your event"} was added successfully`} close={() => setAddedTo(undefined)}>
      <Text style={groupFont.muted}>It's on your {addedTo} now.</Text>
      <PopupActions><Button size="compact" label="Done" onPress={() => setAddedTo(undefined)} /></PopupActions>
    </Panel>}
    {picker === "date" && <Panel title="Date" close={() => setPicker(undefined)}>
      <CalendarGrid selected={date} choose={(value) => { setDate(value); setPicker(undefined); }} />
    </Panel>}
    {picker === "place" && <Panel title="Where's the plan?" close={() => setPicker(undefined)}>
      <ScrollView style={styles.placePicker} contentContainerStyle={styles.placePickerContent}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <PlaceSearchField options={locationOptions} onPick={pickPlace} placeholder="Search spaces" />
        <Text accessibilityRole="header" style={font.h2}>Picked for you</Text>
        {recommendedSpaces.length > 0 ? (
          <ScrollView horizontal keyboardShouldPersistTaps="handled" showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.placeCards}>
            {recommendedSpaces.map((space) => (
              <SpaceCard key={space.id} space={space} width={248}
                highlight={place?.id === space.id ? "Selected" : undefined}
                onPress={() => pickPlace(space)} />
            ))}
          </ScrollView>
        ) : (
          <Text style={groupFont.muted}>
            {moods.length ? "No spaces match your moods. Try searching for a place."
              : "Pick a mood to see recommendations, or search for a place."}
          </Text>
        )}
      </ScrollView>
    </Panel>}
    {(picker === "start" || picker === "end") && <Panel title={picker === "start" ? "Start time" : "End time"}
      close={() => setPicker(undefined)}>
      <ClockTimePicker value={draftTime} onChange={setDraftTime} />
      {endTooEarly && <FieldError message={`Pick a time after ${start}.`} />}
      <PopupActions>
        <Button size="compact" label="Cancel" variant="secondary" onPress={() => setPicker(undefined)} />
        <Button size="compact" label="Save" disabled={endTooEarly} onPress={saveTime} />
      </PopupActions>
    </Panel>}
    {picker === "zone" && <OptionsPanel title="Time zone" selected={zone} options={TIME_ZONES}
      choose={setZone} close={() => setPicker(undefined)} />}
    {picker === "repeat" && <OptionsPanel title="Repeat" selected={repeat} options={REPEAT_OPTIONS}
      choose={setRepeat} close={() => setPicker(undefined)} />}
    {picker === "activity" && <TextDialog title="Plan activity" placeholder="What do you want to do?" initial={activity}
      save={(value) => { setActivity(value); setMoods((current) => current.includes("Other") ? current : [...current, "Other"]); }} close={() => setPicker(undefined)} />}
  </GroupsScreen>;
}

/** A labeled form section. `error` shows a FieldError under the field (the caller adds the red outline). */
function Section({ title, error, children }: { title?: string; error?: string; children: React.ReactNode }) {
  return <View style={styles.section}>
    {title && <Text accessibilityRole="header" style={groupFont.label}>{title}</Text>}
    {children}
    {error && <FieldError message={error} />}
  </View>;
}

const OPTION_HEIGHT = 48;

/** A popup list of choices. Tapping one picks it and closes the popup. */
function CalendarBadge({ service }: { service: ExternalCalendar }) {
  return (
    <View style={[styles.calendarBadge, calendarBadgeStyles[service]]} accessible={false}>
      {service === "outlook" ? (
        <Text allowFontScaling={false} style={styles.outlookMark}>O</Text>
      ) : (
        <>
          <View style={[styles.dateStrip, service === "google" && styles.googleStrip]} />
          <View style={styles.dateBody}>
            <Text allowFontScaling={false} style={[styles.dateMark, service === "google" && styles.googleMark]}>
              {service === "google" ? "31" : "1"}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

const calendarBadgeStyles = StyleSheet.create({
  google: { borderColor: colors.primaryTintBorder, backgroundColor: colors.card },
  outlook: { borderColor: colors.primaryDark, backgroundColor: colors.primary },
  apple: { borderColor: colors.border, backgroundColor: colors.card },
});

function OptionsPanel<T extends string>({ title, options, selected, choose, close }: {
  title: string; options: ReadonlyArray<readonly [T, string]>; selected: T; choose: (value: T) => void; close: () => void;
}) {
  const index = Math.max(0, options.findIndex(([value]) => value === selected));
  return <Panel title={title} close={close}>
    <ScrollView style={styles.optionList} contentOffset={{ x: 0, y: Math.max(0, (index - 2) * OPTION_HEIGHT) }}>
      {options.map(([value, label]) => {
        const active = value === selected;
        return <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: active }}
          onPress={() => { choose(value); close(); }}
          style={({ pressed }) => [styles.option, active && styles.optionActive, pressed && ui.pressed]}>
          <Text style={[groupFont.body, active && styles.optionActiveText]}>{label}</Text>
          {active && <Icon name="check" size={18} color={colors.primary} />}
        </Pressable>;
      })}
    </ScrollView>
  </Panel>;
}

const SWATCH = 32;

const styles = StyleSheet.create({
  placePicker: { flexShrink: 1 },
  placePickerContent: { gap: spacing.md },
  placeCards: { gap: spacing.md, paddingTop: shadowSpace.top, paddingBottom: shadowSpace.bottom,
    paddingHorizontal: spacing.xs },
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  titleCard: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  timeRange: { flexDirection: "row", flexShrink: 1, alignItems: "center", gap: spacing.xs },
  titleInput: { ...groupFont.subtitle, padding: 0, minHeight: 28 },
  section: { gap: spacing.sm, marginTop: spacing.xl },
  swatches: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  // Transparent border by default so the red error outline doesn't shift layout.
  choiceGroup: {
    flexDirection: "row", flexWrap: "wrap", gap: spacing.sm,
    padding: spacing.xs, margin: -spacing.xs - 1.5, borderWidth: 1.5,
    borderColor: "transparent", borderRadius: radius.lg,
  },
  moodCard: {
    flexBasis: "45%", flexGrow: 1, padding: spacing.md, gap: spacing.sm,
    borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card,
  },
  moodCardSelected: { backgroundColor: colors.primaryTint, borderColor: colors.primary },
  moodCardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  moodBadge: { width: spacing.xxl, height: spacing.xxl, borderRadius: radius.sm,
    backgroundColor: colors.tagBlueBg, alignItems: "center", justifyContent: "center" },
  moodCheck: { width: spacing.xl, height: spacing.xl, borderRadius: radius.pill,
    backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" },
  moodLabel: { ...font.label, color: colors.text },
  moodLabelSelected: { color: colors.primaryDark },
  errorBorder: { borderColor: dangerColors.border, borderWidth: 1.5 },
  swatchRing: { padding: 2, borderRadius: radius.pill, borderWidth: 2, borderColor: "transparent" },
  swatchRingActive: { borderColor: colors.text },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  calendarButtons: { gap: spacing.sm },
  calendarButton: { flexDirection: "row", alignItems: "center", gap: spacing.md,
    padding: spacing.md, backgroundColor: colors.card, borderWidth: 1,
    borderColor: colors.border, borderRadius: radius.lg },
  calendarSelected: { backgroundColor: colors.primaryTint, borderColor: colors.primaryTintBorder },
  calendarLabel: { ...font.label, flex: 1 },
  calendarBadge: { width: spacing.xxl, height: spacing.xxl, borderRadius: radius.sm,
    borderWidth: 1, alignItems: "center", justifyContent: "center", overflow: "hidden" },
  dateStrip: { height: spacing.sm, alignSelf: "stretch", backgroundColor: dangerColors.text },
  googleStrip: { backgroundColor: colors.primary },
  dateBody: { flex: 1, justifyContent: "center" },
  dateMark: { ...font.caption, fontWeight: "700", color: colors.text },
  googleMark: { color: colors.primaryDark },
  outlookMark: { ...font.title, fontWeight: "700", color: colors.textOnPrimary },
  calendarAction: { width: spacing.xl, height: spacing.xl, borderRadius: radius.pill,
    backgroundColor: colors.primaryTint, alignItems: "center", justifyContent: "center" },
  calendarActionSelected: { backgroundColor: colors.primary },
  description: { ...groupFont.body, minHeight: 96, padding: spacing.lg, textAlignVertical: "top" },
  saveArea: { marginTop: spacing.xxl, gap: spacing.sm },
  optionList: { maxHeight: OPTION_HEIGHT * 6 },
  option: { minHeight: OPTION_HEIGHT, flexDirection: "row", alignItems: "center", gap: spacing.md,
    paddingHorizontal: spacing.md, borderRadius: radius.md },
  optionActive: { backgroundColor: colors.primaryTint },
  optionActiveText: { color: colors.primaryDark, fontWeight: "600" },
});
