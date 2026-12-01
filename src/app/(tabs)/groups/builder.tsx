import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../../../components/Button";
import { FieldError } from "../../../components/FieldError";
import { Icon } from "../../../components/Icon";
import { ListCard, ListRow } from "../../../components/ListRow";
import { PopupActions } from "../../../components/PopupActions";
import { SELF, SOLO_GROUP } from "../../../data/friends";
import {
  DEMO_DATE, EXTERNAL_CALENDARS, PLAN_MOOD_CHOICES, REPEAT_OPTIONS, TIME_OPTIONS, TIME_ZONES,
  type ExternalCalendar, type Mood, type PlanInput, type PlanRepeat,
} from "../../../data/plans";
import type { Space } from "../../../data/spaces";
import { useApp } from "../../../state/AppStore";
import { colors, eventColors, radius, spacing, type EventColor } from "../../../theme";
import {
  groupFont, CalendarGrid, dateFromKey, FriendRow, GroupMembers, GroupsScreen, GroupsTitle, InviteDialog,
  InviteFriendButton, Panel, Pill, TextDialog, ui, useGroups,
} from "./_layout";

type Picker = "date" | "start" | "end" | "zone" | "repeat" | "location" | "invite" | "activity";

const DEFAULT_START = "10:00 AM";
const ONE_HOUR = 4; // TIME_OPTIONS steps are 15 minutes

function deviceZone(): string {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (TIME_ZONES.some(([id]) => id === zone)) return zone;
  } catch {
    // Fall through to the default.
  }
  return TIME_ZONES[0][0];
}

/** Calendar-style plan builder: title, when, where, color, details, who, and sync. */
export default function PlanBuilder() {
  const params = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { friends, spaces, generatePlan, addPlanToCalendar } = useApp();
  const { groups } = useGroups();
  const group = groups.find(({ id }) => params.id === id);

  const [title, setTitle] = useState("");
  const [date, setDate] = useState(params.date ?? DEMO_DATE);
  const [start, setStart] = useState(DEFAULT_START);
  const [end, setEnd] = useState(TIME_OPTIONS[TIME_OPTIONS.indexOf(DEFAULT_START) + ONE_HOUR]);
  const [zone, setZone] = useState(deviceZone);
  const [repeat, setRepeat] = useState<PlanRepeat>("none");
  const [place, setPlace] = useState<Space>();
  const [color, setColor] = useState<EventColor>("blue");
  const [description, setDescription] = useState("");
  const [mood, setMood] = useState<Mood>();
  const [activity, setActivity] = useState("");
  const [joiningChoice, setJoining] = useState<PlanInput["joining"]>("Solo");
  const [attendeeIds, setAttendees] = useState<string[]>([]);
  const [inviteGroup, setInviteGroup] = useState(false);
  const [syncTo, setSyncTo] = useState<ExternalCalendar[]>([]);
  const [addedTo, setAddedTo] = useState<string>();
  const [picker, setPicker] = useState<Picker>();
  const [showError, setShowError] = useState(false);

  const recommended = friends.find(({ id }) => group?.memberIds.includes(id)) ?? friends[0];
  const toggleAttendee = (id: string) => setAttendees((current) => current.includes(id)
    ? current.filter((entry) => entry !== id) : [...current, id]);

  // Mood-matched places first (same Places/spaces layer as Discover), then the rest.
  const locationOptions = useMemo(() => {
    const suggested = mood ? generatePlan({ groupId: "", date, mood, joining: "Solo", attendeeIds: [] }) : [];
    const ids = new Set(suggested.map(({ id }) => id));
    return [...suggested, ...spaces.filter(({ id }) => !ids.has(id))];
  }, [mood, spaces, generatePlan, date]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Group unavailable.</Text></GroupsScreen>;
  const isGroupCalendar = group.id !== SOLO_GROUP;
  const groupInvitees = group.memberIds.filter((id) => id !== SELF);
  const inviteGroupLabel = inviteGroup ? `${group.name} added to plan!` : `Invite ${group.name}`;
  const isSolo = group.id === SOLO_GROUP;
  // Solo calendar: plans are always solo, so there's no "Who's joining?" question.
  const joining = isSolo ? "Solo" : isGroupCalendar ? "Group" : joiningChoice;
  const missing = !title.trim() || !place;

  function chooseStart(value: string) {
    setStart(value);
    const startIndex = TIME_OPTIONS.indexOf(value);
    // Keep the end after the start, an hour later by default.
    if (TIME_OPTIONS.indexOf(end) <= startIndex) {
      setEnd(TIME_OPTIONS[Math.min(startIndex + ONE_HOUR, TIME_OPTIONS.length - 1)]);
    }
  }

  function save() {
    if (!group || missing || !place) {
      setShowError(true);
      return;
    }
    const input: PlanInput = {
      groupId: group.id, date, mood: mood ?? "Other", joining,
      attendeeIds: isGroupCalendar ? (inviteGroup ? groupInvitees : []) : joining === "Group" ? attendeeIds : [],
      activity: mood === "Other" ? activity : undefined,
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

    <View style={[styles.card, styles.titleCard]}>
      <TextInput accessibilityLabel="Plan title" value={title} placeholder="What's the plan?"
        placeholderTextColor={colors.textMuted} maxLength={60} returnKeyType="done"
        onChangeText={(text) => { setTitle(text); if (showError && text.trim() && place) setShowError(false); }}
        cursorColor={colors.primary} selectionColor={colors.primary} style={styles.titleInput} />
    </View>

    <Section title="When">
      <ListCard style={styles.card}>
        <ListRow first icon="calendar" label="Date" subtitle={dateLabel} onPress={() => setPicker("date")} />
        <ListRow label="Starts" subtitle={start} onPress={() => setPicker("start")} />
        <ListRow label="Ends" subtitle={end} onPress={() => setPicker("end")} />
        <ListRow label="Time zone" subtitle={zoneLabel} onPress={() => setPicker("zone")} />
        <ListRow label="Repeat" subtitle={repeatLabel} onPress={() => setPicker("repeat")} />
      </ListCard>
    </Section>

    <Section title="Where">
      <ListCard style={styles.card}>
        <ListRow first icon="map-pin" label={place?.name ?? "Add a location"}
          subtitle={place ? [place.type, place.distance].filter(Boolean).join(" · ") : "Where are you meeting?"}
          onPress={() => setPicker("location")} />
      </ListCard>
    </Section>

    <Section title="What are you in the mood for?">
      <View style={[ui.row, ui.wrap]}>
        {PLAN_MOOD_CHOICES.map(([label]) => <Pill key={label} label={label} selected={label === mood}
          onPress={() => label === "Other" ? setPicker("activity") : setMood(label === mood ? undefined : label)} />)}
      </View>
      {mood === "Other" && !!activity && <Text style={groupFont.muted}>{activity}</Text>}
    </Section>

    <Section title="Event color">
      <View style={[styles.card, styles.swatches]} accessibilityRole="radiogroup">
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
      <Text style={groupFont.muted}>This color marks the plan in your calendar.</Text>
    </Section>

    <Section title="Description">
      <TextInput accessibilityLabel="Description" value={description} onChangeText={setDescription}
        placeholder="Anything people should know?" placeholderTextColor={colors.textMuted} multiline
        cursorColor={colors.primary} selectionColor={colors.primary} style={[styles.card, styles.description]} />
    </Section>

    {!isSolo && <Section title="Who's joining?">
      {isGroupCalendar ? <Pressable accessibilityRole="button" accessibilityLabel={inviteGroupLabel}
        accessibilityState={{ selected: inviteGroup, disabled: groupInvitees.length === 0 }}
        disabled={groupInvitees.length === 0} onPress={() => setInviteGroup((selected) => !selected)}
        style={[ui.pill, ui.row, inviteGroup && ui.pillActive, groupInvitees.length === 0 && ui.disabled]}>
        <Text style={[ui.pillLabel, ui.flex, inviteGroup && ui.onPrimary]}>{inviteGroupLabel}</Text>
        <View style={styles.inviteMembers}><GroupMembers memberIds={group.memberIds} friends={friends} /></View>
      </Pressable> : <View style={ui.row}>
        {(["Solo", "Group"] as const).map((label) => <Pill key={label} label={label} selected={label === joining}
          onPress={() => setJoining(label)} />)}
      </View>}
      {!isGroupCalendar && joining === "Group" && <>
        <InviteFriendButton onPress={() => setPicker("invite")} />
        {friends.filter(({ id }) => attendeeIds.includes(id) || id === recommended?.id).map(({ id }) => (
          <FriendRow key={id} id={id} recommended={id === recommended?.id} added={attendeeIds.includes(id)}
            addedLabel="Added to plan!" onPress={() => toggleAttendee(id)} />
        ))}
      </>}
    </Section>}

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
      {showError && missing && <FieldError message={!title.trim() && !place
        ? "Add a title and a location to save."
        : !title.trim() ? "Add a title to save." : "Add a location to save."} />}
      <Button label="Save" onPress={save} />
    </View>

    {addedTo && <Panel close={() => setAddedTo(undefined)}>
      <Text accessibilityLiveRegion="polite" style={groupFont.subtitle}>
        {title.trim() || "Your event"} was added successfully
      </Text>
      <Text style={groupFont.muted}>It's on your {addedTo} now.</Text>
      <PopupActions><Pill label="Done" primary onPress={() => setAddedTo(undefined)} /></PopupActions>
    </Panel>}
    {picker === "date" && <Panel close={() => setPicker(undefined)}>
      <Text style={groupFont.subtitle}>Date</Text>
      <CalendarGrid selected={date} choose={(value) => { setDate(value); setPicker(undefined); }} />
    </Panel>}
    {picker === "start" && <OptionsPanel title="Starts" selected={start}
      options={TIME_OPTIONS.map((t) => [t, t] as const)} choose={chooseStart} close={() => setPicker(undefined)} />}
    {picker === "end" && <OptionsPanel title="Ends" selected={end}
      options={TIME_OPTIONS.slice(TIME_OPTIONS.indexOf(start) + 1).map((t) => [t, t] as const)}
      choose={setEnd} close={() => setPicker(undefined)} />}
    {picker === "zone" && <OptionsPanel title="Time zone" selected={zone} options={TIME_ZONES}
      choose={setZone} close={() => setPicker(undefined)} />}
    {picker === "repeat" && <OptionsPanel title="Repeat" selected={repeat} options={REPEAT_OPTIONS}
      choose={setRepeat} close={() => setPicker(undefined)} />}
    {picker === "location" && <LocationPanel options={locationOptions} selected={place?.id}
      choose={(space) => { setPlace(space); if (showError && title.trim()) setShowError(false); }}
      close={() => setPicker(undefined)} />}
    {picker === "invite" && <InviteDialog selected={attendeeIds} invite={toggleAttendee} close={() => setPicker(undefined)} addedLabel="Added to plan!" />}
    {picker === "activity" && <TextDialog placeholder="What do you want to do?" initial={activity}
      save={(value) => { setActivity(value); setMood("Other"); }} close={() => setPicker(undefined)} />}
  </GroupsScreen>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <View style={styles.section}>
    <Text accessibilityRole="header" style={groupFont.label}>{title}</Text>
    {children}
  </View>;
}

const OPTION_HEIGHT = 48;

/** A popup list of choices. Tapping one picks it and closes the popup. */
function OptionsPanel<T extends string>({ title, options, selected, choose, close }: {
  title: string; options: ReadonlyArray<readonly [T, string]>; selected: T; choose: (value: T) => void; close: () => void;
}) {
  const index = Math.max(0, options.findIndex(([value]) => value === selected));
  return <Panel close={close}>
    <Text style={groupFont.subtitle}>{title}</Text>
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

/** Location picker: search the same spaces Discover uses. Mood matches come first. */
function LocationPanel({ options, selected, choose, close }: {
  options: Space[]; selected?: string; choose: (space: Space) => void; close: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = options.filter(({ name, type }) => !q || `${name} ${type}`.toLowerCase().includes(q));
  return <Panel close={close} hideCloseButton field={
    <View style={[ui.inviteField, ui.inviteSearchOutline]}>
      <Icon name="search" size={18} color={colors.primaryDark} />
      <TextInput accessibilityLabel="Where are you meeting?" placeholder="Where are you meeting?"
        placeholderTextColor={colors.textMuted} value={query} onChangeText={setQuery} autoCorrect={false}
        style={ui.inviteInput} />
    </View>
  }>
    <ScrollView keyboardShouldPersistTaps="handled" style={styles.optionList}>
      {matches.map((space) => {
        const active = space.id === selected;
        return <Pressable key={space.id} accessibilityRole="button" accessibilityState={{ selected: active }}
          onPress={() => { choose(space); close(); }}
          style={({ pressed }) => [styles.option, active && styles.optionActive, pressed && ui.pressed]}>
          <View style={ui.flex}>
            <Text style={[groupFont.body, active && styles.optionActiveText]} numberOfLines={1}>{space.name}</Text>
            <Text style={groupFont.muted} numberOfLines={1}>{[space.type, space.distance].filter(Boolean).join(" · ")}</Text>
          </View>
          {active && <Icon name="check" size={18} color={colors.primary} />}
        </Pressable>;
      })}
      {!matches.length && <Text style={groupFont.muted}>No places found. Try another search.</Text>}
    </ScrollView>
  </Panel>;
}

const SWATCH = 32;

const styles = StyleSheet.create({
  card: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
  titleCard: { paddingHorizontal: spacing.lg, paddingVertical: spacing.md, marginTop: spacing.lg },
  titleInput: { ...groupFont.subtitle, padding: 0, minHeight: 28 },
  section: { gap: spacing.sm, marginTop: spacing.xl },
  swatches: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", padding: spacing.md },
  swatchRing: { padding: 2, borderRadius: radius.pill, borderWidth: 2, borderColor: "transparent" },
  swatchRingActive: { borderColor: colors.text },
  swatch: { width: SWATCH, height: SWATCH, borderRadius: radius.pill, alignItems: "center", justifyContent: "center",
    borderWidth: 1, borderColor: colors.border },
  calendarButtons: { gap: spacing.sm },
  description: { ...groupFont.body, minHeight: 96, padding: spacing.lg, textAlignVertical: "top" },
  inviteMembers: { maxWidth: "50%" },
  saveArea: { marginTop: spacing.xxl, gap: spacing.sm },
  optionList: { maxHeight: OPTION_HEIGHT * 6 },
  option: { minHeight: OPTION_HEIGHT, flexDirection: "row", alignItems: "center", gap: spacing.md,
    paddingHorizontal: spacing.md, borderRadius: radius.md },
  optionActive: { backgroundColor: colors.primaryTint },
  optionActiveText: { color: colors.primaryDark, fontWeight: "600" },
});
