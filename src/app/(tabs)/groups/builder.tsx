import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../components/Button";
import { FieldError } from "../../../components/FieldError";
import { Icon } from "../../../components/Icon";
import { ListCard, ListRow } from "../../../components/ListRow";
import { PopupActions } from "../../../components/PopupActions";
import { ClockTimePicker } from "../../../components/ClockTimePicker";
import { PlaceSearchField } from "../../../components/PlaceSearchField";
import { SELF, SOLO_GROUP } from "../../../data/friends";
import {
  DEMO_DATE, EXTERNAL_CALENDARS, MOOD_LABELS, PLAN_MOOD_CHOICES, REPEAT_OPTIONS, TIME_ZONES, formatTime, parseTime,
  type ExternalCalendar, type Mood, type PlanInput, type PlanRepeat,
} from "../../../data/plans";
import type { Space } from "../../../data/spaces";
import { useApp } from "../../../state/AppStore";
import { colors, dangerColors, eventColors, radius, spacing, type EventColor } from "../../../theme";
import {
  groupFont, CalendarGrid, dateFromKey, GroupsScreen, GroupsTitle, Panel, Pill, TextDialog, ui, useGroups,
} from "./_layout";

type Picker = "date" | "start" | "end" | "zone" | "repeat" | "activity";

const DEFAULT_START = 10 * 60; // 10:00 AM, in minutes after midnight
const ONE_HOUR = 60;
const LAST_MINUTE = 24 * 60 - 1;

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
 * Calendar-style plan builder: name, when, where, moods, color, description,
 * and sync. Everyone in the group is assumed to join, so there's no invite step.
 */
export default function PlanBuilder() {
  const params = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { spaces, generatePlan, addPlanToCalendar } = useApp();
  const { groups } = useGroups();
  const group = groups.find(({ id }) => params.id === id);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(params.date ?? DEMO_DATE);
  const [start, setStart] = useState(formatTime(DEFAULT_START));
  const [end, setEnd] = useState(formatTime(DEFAULT_START + ONE_HOUR));
  /** Time being edited in the clock popup (minutes after midnight). */
  const [draftTime, setDraftTime] = useState(DEFAULT_START);
  const [zone, setZone] = useState(deviceZone);
  const [repeat, setRepeat] = useState<PlanRepeat>("none");
  const [place, setPlace] = useState<Space>();
  const [color, setColor] = useState<EventColor>("blue");
  const [description, setDescription] = useState("");
  const [moods, setMoods] = useState<Mood[]>([]);
  const [activity, setActivity] = useState("");
  const [syncTo, setSyncTo] = useState<ExternalCalendar[]>([]);
  const [addedTo, setAddedTo] = useState<string>();
  const [picker, setPicker] = useState<Picker>();
  const [showError, setShowError] = useState(false);

  const toggleMood = (value: Mood) => setMoods((current) => current.includes(value)
    ? current.filter((entry) => entry !== value) : [...current, value]);

  // Places matching any picked mood first (same Places/spaces layer as Discover), then the rest.
  const locationOptions = useMemo(() => {
    const suggested = moods.flatMap((m) => generatePlan({ groupId: "", date, mood: m, joining: "Solo", attendeeIds: [] }));
    const seen = new Set<string>();
    return [...suggested, ...spaces].filter(({ id }) => !seen.has(id) && !!seen.add(id));
  }, [moods, spaces, generatePlan, date]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Group unavailable.</Text></GroupsScreen>;
  // Everyone in the group joins the plan. The solo calendar is always just you.
  const attendeeIds = group.id === SOLO_GROUP ? [] : group.memberIds.filter((id) => id !== SELF);
  const joining: PlanInput["joining"] = attendeeIds.length ? "Group" : "Solo";
  // Everything but Description and Add to other calendars is required.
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
    const id = addPlanToCalendar(input, place);
    router.replace({ pathname: "/groups/event/[id]", params: { id, added: "1" } });
  }

  const dateLabel = dateFromKey(date).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const zoneLabel = TIME_ZONES.find(([id]) => id === zone)?.[1] ?? zone;
  const repeatLabel = REPEAT_OPTIONS.find(([id]) => id === repeat)?.[1] ?? "Does not repeat";

  return <GroupsScreen back={group.name}>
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
          <Pill label={start} accessibilityLabel={`Starts at ${start}. Change start time`} onPress={() => openTime("start")} />
          <Text style={groupFont.muted}>to</Text>
          <Pill label={end} accessibilityLabel={`Ends at ${end}. Change end time`} onPress={() => openTime("end")} />
        </View>} />
        <ListRow icon="globe" label="Time zone" subtitle={zoneLabel} chevron={false} onPress={() => setPicker("zone")} />
        <ListRow icon="repeat" label="Repeat" subtitle={repeatLabel} chevron={false} onPress={() => setPicker("repeat")} />
      </ListCard>
    </Section>

    <Section error={errorFor("place")}>
      <PlaceSearchField value={place} options={locationOptions} onPick={setPlace}
        placeholder="Where's the plan?" style={errorFor("place") && styles.errorBorder} />
    </Section>

    <Section title="What are you in the mood for?" error={errorFor("mood")}>
      <View style={[ui.row, ui.wrap, styles.choiceGroup, errorFor("mood") && styles.errorBorder]}
        accessibilityHint="Pick as many as you like">
        {PLAN_MOOD_CHOICES.map(([value]) => <Pill key={value} label={MOOD_LABELS[value]} selected={moods.includes(value)}
          onPress={() => value === "Other" && !moods.includes("Other") ? setPicker("activity") : toggleMood(value)} />)}
      </View>
      {moods.includes("Other") && !!activity && <Text style={groupFont.muted}>{activity}</Text>}
    </Section>

    <Section title="Event color">
      <View style={styles.swatches} accessibilityRole="radiogroup">
        {(Object.keys(eventColors) as EventColor[]).map((key) => {
          const active = key === color;
          return <Pressable key={key} accessibilityRole="radio" accessibilityLabel={key}
            accessibilityState={{ selected: active }} hitSlop={spacing.xs} onPress={() => setColor(key)}
            style={[styles.swatchRing, active && styles.swatchRingActive]}>
            <View style={[styles.swatch, { backgroundColor: eventColors[key] }]}>
              {active && <Icon name="check" size={16} />}
            </View>
          </Pressable>;
        })}
      </View>
    </Section>

    <Section title="Description">
      <TextInput accessibilityLabel="Description" value={description} onChangeText={setDescription}
        placeholder="Anything people should know?" placeholderTextColor={colors.textMuted} multiline
        cursorColor={colors.primary} selectionColor={colors.primary} style={[styles.card, styles.description]} />
    </Section>

    <Section title="Add to other calendars">
      <View style={styles.calendarButtons}>
        {EXTERNAL_CALENDARS.map(([id, label]) => <Button key={id} label={label} variant="secondary"
          onPress={() => {
            // Placeholder: no real sync yet, just remember the pick and confirm.
            setSyncTo((current) => current.includes(id) ? current : [...current, id]);
            setAddedTo(label);
          }} />)}
      </View>
    </Section>

    <View style={styles.saveArea}>
      {showError && missing && <FieldError message="Fill in the fields marked in red to save." />}
      <Button label="Save" onPress={save} />
    </View>

    {addedTo && <Panel title={`${title.trim() || "Your event"} was added successfully`} close={() => setAddedTo(undefined)}>
      <Text style={groupFont.muted}>It's on your {addedTo} now.</Text>
      <PopupActions><Pill label="Done" primary onPress={() => setAddedTo(undefined)} /></PopupActions>
    </Panel>}
    {picker === "date" && <Panel title="Date" close={() => setPicker(undefined)}>
      <CalendarGrid selected={date} choose={(value) => { setDate(value); setPicker(undefined); }} />
    </Panel>}
    {(picker === "start" || picker === "end") && <Panel title={picker === "start" ? "Start time" : "End time"}
      close={() => setPicker(undefined)}>
      <ClockTimePicker value={draftTime} onChange={setDraftTime} />
      {endTooEarly && <FieldError message={`Pick a time after ${start}.`} />}
      <PopupActions>
        <Pill label="Cancel" onPress={() => setPicker(undefined)} />
        <Pill label="Save" primary disabled={endTooEarly} onPress={saveTime} />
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
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  titleCard: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  timeRange: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  titleInput: { ...groupFont.subtitle, padding: 0, minHeight: 28 },
  section: { gap: spacing.sm, marginTop: spacing.xl },
  swatches: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  // Transparent border by default so the red error outline doesn't shift layout.
  choiceGroup: { padding: spacing.xs, margin: -spacing.xs - 1.5, borderWidth: 1.5, borderColor: "transparent", borderRadius: radius.lg },
  errorBorder: { borderColor: dangerColors.border, borderWidth: 1.5 },
  swatchRing: { padding: 2, borderRadius: radius.pill, borderWidth: 2, borderColor: "transparent" },
  swatchRingActive: { borderColor: colors.text },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radius.pill, alignItems: "center", justifyContent: "center" },
  calendarButtons: { gap: spacing.sm },
  description: { ...groupFont.body, minHeight: 96, padding: spacing.lg, textAlignVertical: "top" },
  saveArea: { marginTop: spacing.xxl, gap: spacing.sm },
  optionList: { maxHeight: OPTION_HEIGHT * 6 },
  option: { minHeight: OPTION_HEIGHT, flexDirection: "row", alignItems: "center", gap: spacing.md,
    paddingHorizontal: spacing.md, borderRadius: radius.md },
  optionActive: { backgroundColor: colors.primaryTint },
  optionActiveText: { color: colors.primaryDark, fontWeight: "600" },
});
