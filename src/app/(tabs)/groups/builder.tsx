import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { DEMO_DATE, type Mood, type PlanInput, type TimeOfDay } from "../../../data/plans";
import { useApp } from "../../../state/AppStore";
import { colors, font, spacing } from "../../../theme";
import { CalendarGrid, dateFromKey, FriendRow, GroupsScreen, InviteDialog, Panel, Pill, PrimaryAction, TextDialog, ui } from "./_layout";
import { Icon, type IconName } from "../../../components/Icon";
import { ICON_XML } from "../../../components/iconXml";

const times: [TimeOfDay, string][] = [["Morning", "☼"], ["Afternoon", "☁"], ["Night", "☾"]];
const moods: [Mood, string][] = [["Work", "reading"], ["Creative", "sparkle"], ["Exercise", "hiking"], ["Meal", "cooking"], ["Party", "dance"], ["Other", "⋯"]];

export default function PlanBuilder() {
  const params = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { groups, friends } = useApp();
  const group = groups.find(({ id }) => params.id === id);
  const [date, setDate] = useState(params.date ?? DEMO_DATE);
  const [timeOfDay, setTime] = useState<TimeOfDay>();
  const [mood, setMood] = useState<Mood>();
  const [joining, setJoining] = useState<PlanInput["joining"]>();
  const [activity, setActivity] = useState("");
  const [attendeeIds, setAttendees] = useState<string[]>([]);
  const [dialog, setDialog] = useState<"date" | "invite" | "activity">();
  const recommended = friends.find(({ id }) => group?.memberIds.includes(id)) ?? friends[0];
  const toggleAttendee = (id: string) => setAttendees((current) => current.includes(id)
    ? current.filter((entry) => entry !== id) : [...current, id]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={font.body}>Calendar unavailable.</Text></GroupsScreen>;

  function generate() {
    if (!group || !mood || !joining) return;
    const input: PlanInput = {
      groupId: group.id, date, timeOfDay, mood, joining,
      attendeeIds: joining === "Group" ? attendeeIds : [],
      activity: mood === "Other" ? activity : undefined,
    };
    router.push({ pathname: "/groups/details", params: { draft: JSON.stringify(input) } });
  }

  return <GroupsScreen back={group.name} footer={mood && joining && <PrimaryAction label="Generate plan" onPress={generate} />}>
    <Text accessibilityRole="header" style={font.h2}>Let's make some plans!</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Choose date" onPress={() => setDialog("date")} style={[ui.card, ui.row]}>
      <Text style={font.caption}>Date</Text><Text style={font.label}>{dateFromKey(date).toLocaleDateString("en-US")}</Text><Icon name="chevron-down" size={20} />
    </Pressable>
    <Text style={font.caption}>Time of day</Text>
    <View style={ui.row}>
      {times.map(([label, glyph]) => <Choice key={label} label={label} glyph={glyph} active={label === timeOfDay} choose={() => setTime(label)} />)}
    </View>
    <Text style={font.caption}>What are you in the mood for?</Text>
    <View style={ui.row}>
      {moods.slice(0, 3).map(([label, glyph]) => <Choice key={label} label={label} glyph={glyph} active={label === mood} choose={() => setMood(label)} />)}
    </View>
    <View style={ui.row}>
      {moods.slice(3).map(([label, glyph]) => <Choice key={label} label={label} glyph={glyph} active={label === mood}
        choose={() => label === "Other" ? setDialog("activity") : setMood(label)} />)}
    </View>
    {mood === "Other" && !!activity && <Text style={font.caption}>{activity}</Text>}
    <Text style={font.caption}>Who's joining?</Text>
    <View style={ui.row}>
      {(["Solo", "Group"] as const).map((label) => <View key={label} style={ui.flex}>
        <Pill label={label} selected={label === joining} onPress={() => setJoining(label)} />
      </View>)}
    </View>
    {joining === "Group" && <>
      <Pressable accessibilityRole="button" onPress={() => setDialog("invite")} style={[ui.card, ui.row]}>
        <Icon name="search" size={20} /><Text style={font.caption}>Invite a friend</Text>
      </Pressable>
      {friends.filter(({ id }) => id === recommended?.id || attendeeIds.includes(id)).map(({ id }) => (
        <FriendRow key={id} id={id} recommended={id === recommended?.id} added={attendeeIds.includes(id)}
          addedLabel="Added to plan!" onPress={() => toggleAttendee(id)} />
      ))}
    </>}
    {dialog === "date" && <Panel close={() => setDialog(undefined)}><CalendarGrid selected={date} choose={(value) => { setDate(value); setDialog(undefined); }} /></Panel>}
    {dialog === "invite" && <InviteDialog selected={attendeeIds} invite={toggleAttendee} close={() => setDialog(undefined)} addedLabel="Added to plan!" />}
    {dialog === "activity" && <TextDialog placeholder="What would you like to do?" initial={activity}
      save={(value) => { setActivity(value); setMood("Other"); }} close={() => setDialog(undefined)} />}
  </GroupsScreen>;
}

function Choice({ label, glyph, active, choose }: { label: string; glyph: string; active: boolean; choose: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: active }}
    onPress={choose} style={[ui.card, styles.choice, active && ui.selected]}>
    {glyph in ICON_XML
      ? <Icon name={glyph as IconName} color={active ? colors.textOnPrimary : undefined} />
      : <Text style={[font.h2, active && ui.onPrimary]}>{glyph}</Text>}
    <Text style={[font.caption, active && ui.onPrimary]}>{label}</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  choice: { paddingHorizontal: spacing.xs, paddingVertical: spacing.md, alignItems: "center", flex: 1 },
});
