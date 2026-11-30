import { useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon, type IconName } from "../../../components/Icon";
import { ICON_XML } from "../../../components/iconXml";
import { SELF, SOLO_GROUP } from "../../../data/friends";
import { DEMO_DATE, type Mood, type PlanInput, type TimeOfDay } from "../../../data/plans";
import { useApp } from "../../../state/AppStore";
import { colors, radius, spacing } from "../../../theme";
import { groupFont, CalendarGrid, dateFromKey, FriendRow, GroupMembers, GroupsScreen, GroupsTitle, InviteDialog, InviteFriendButton, Panel, Pill, PrimaryAction, TextDialog, ui, useGroups } from "./_layout";

const times: [TimeOfDay, string, string][] = [
  ["Morning", "☼", colors.tagYellowText],
  ["Afternoon", "☁", colors.primaryDark],
  ["Night", "☾", colors.primaryDark],
];
const moods: [Mood, string, string][] = [
  ["Work", "reading", colors.primaryDark],
  ["Creative", "sparkle", colors.primaryDark],
  ["Exercise", "hiking", colors.tagGreenText],
  ["Meal", "cooking", colors.tagYellowText],
  ["Party", "dance", colors.tagYellowText],
  ["Other", "⋯", colors.primaryDark],
];

export default function PlanBuilder() {
  const params = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { friends } = useApp();
  const { groups } = useGroups();
  const group = groups.find(({ id }) => params.id === id);
  const [date, setDate] = useState(params.date ?? DEMO_DATE);
  const [timeOfDay, setTime] = useState<TimeOfDay>();
  const [mood, setMood] = useState<Mood>();
  const [joiningChoice, setJoining] = useState<PlanInput["joining"]>();
  const [activity, setActivity] = useState("");
  const [attendeeIds, setAttendees] = useState<string[]>([]);
  const [inviteGroup, setInviteGroup] = useState(false);
  const [dialog, setDialog] = useState<"date" | "invite" | "activity">();
  const recommended = friends.find(({ id }) => group?.memberIds.includes(id)) ?? friends[0];
  const toggleAttendee = (id: string) => setAttendees((current) => current.includes(id)
    ? current.filter((entry) => entry !== id) : [...current, id]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={groupFont.body}>Group unavailable.</Text></GroupsScreen>;
  const isGroupCalendar = group.id !== SOLO_GROUP;
  const groupInvitees = group.memberIds.filter((id) => id !== SELF);
  const inviteGroupLabel = inviteGroup ? `${group.name} added to plan!` : `Invite ${group.name}`;
  const joining = isGroupCalendar ? "Group" : joiningChoice;
  const formattedDate = dateFromKey(date).toLocaleDateString("en-US");

  function generate() {
    if (!group || !mood || !joining) return;
    const input: PlanInput = {
      groupId: group.id, date, timeOfDay, mood, joining,
      attendeeIds: isGroupCalendar ? (inviteGroup ? groupInvitees : []) : joining === "Group" ? attendeeIds : [],
      activity: mood === "Other" ? activity : undefined,
    };
    router.push({ pathname: "/groups/details", params: { draft: JSON.stringify(input) } });
  }

  return <GroupsScreen back={group.name} footer={mood && joining && <PrimaryAction label="Generate plan" onPress={generate} />}>
    <GroupsTitle>Let's make some plans!</GroupsTitle>
    <View style={[ui.card, ui.blueSurface, styles.cardSections]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Choose date, ${formattedDate}`}
        accessibilityState={{ expanded: dialog === "date" }} onPress={() => setDialog("date")} style={[ui.card, ui.row, styles.dateSelector]}>
        <Text style={groupFont.muted}>Date</Text>
        <Text style={groupFont.body}>{formattedDate}</Text>
        <Icon name="chevron-down" size={20} />
      </Pressable>
      <View style={styles.section}>
        <Text style={groupFont.label}>Time of day</Text>
        <View style={ui.row}>
          {times.map(([label, glyph, color]) => <Choice key={label} label={label} glyph={glyph} color={color} active={label === timeOfDay} choose={() => setTime(label)} />)}
        </View>
      </View>
      <View style={styles.section}>
        <Text style={groupFont.label}>What are you in the mood for?</Text>
        <View style={ui.row}>
          {moods.slice(0, 3).map(([label, glyph, color]) => <Choice key={label} label={label} glyph={glyph} color={color} active={label === mood} choose={() => setMood(label)} />)}
        </View>
        <View style={ui.row}>
          {moods.slice(3).map(([label, glyph, color]) => <Choice key={label} label={label} glyph={glyph} color={color} active={label === mood}
            choose={() => label === "Other" ? setDialog("activity") : setMood(label)} />)}
        </View>
        {mood === "Other" && !!activity && <Text style={groupFont.muted}>{activity}</Text>}
      </View>
    </View>
    <View style={ui.card}>
      <Text style={groupFont.label}>Who's joining?</Text>
      {isGroupCalendar ? <Pressable accessibilityRole="button" accessibilityLabel={inviteGroupLabel}
        accessibilityState={{ selected: inviteGroup, disabled: groupInvitees.length === 0 }}
        disabled={groupInvitees.length === 0} onPress={() => setInviteGroup((selected) => !selected)}
        style={({ pressed }) => [ui.card, ui.row, ui.darkPill, pressed && ui.invertedInvite, inviteGroup && ui.addedInvite, groupInvitees.length === 0 && ui.disabled]}>
        {({ pressed }) => <>
          <Text style={[groupFont.label, ui.flex, pressed ? ui.darkText : ui.onPrimary, inviteGroup && ui.inviteGreenText]}>{inviteGroupLabel}</Text>
          <View style={styles.inviteMembers}><GroupMembers memberIds={group.memberIds} friends={friends} /></View>
        </>}
      </Pressable> : <View style={ui.row}>
        {(["Solo", "Group"] as const).map((label) => <View key={label} style={ui.flex}>
          <Pill label={label} selected={label === joining} onPress={() => setJoining(label)} />
        </View>)}
      </View>}
      {!isGroupCalendar && joining === "Group" && <>
        <InviteFriendButton onPress={() => setDialog("invite")} />
        {friends.filter(({ id }) => attendeeIds.includes(id) || id === recommended?.id).map(({ id }) => (
          <FriendRow key={id} id={id} recommended={id === recommended?.id} added={attendeeIds.includes(id)}
            addedLabel="Added to plan!" onPress={() => toggleAttendee(id)} />
        ))}
      </>}
    </View>
    {dialog === "date" && <Panel close={() => setDialog(undefined)}><CalendarGrid selected={date} choose={(value) => { setDate(value); setDialog(undefined); }} /></Panel>}
    {dialog === "invite" && <InviteDialog selected={attendeeIds} invite={toggleAttendee} close={() => setDialog(undefined)} addedLabel="Added to plan!" />}
    {dialog === "activity" && <TextDialog placeholder="What would you like to do?" initial={activity}
      save={(value) => { setActivity(value); setMood("Other"); }} close={() => setDialog(undefined)} />}
  </GroupsScreen>;
}

function Choice({ label, glyph, color, active, choose }: { label: string; glyph: string; color: string; active: boolean; choose: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected: active }}
    onPress={choose} style={[ui.card, styles.choice, active && ui.selected]}>
    {Object.hasOwn(ICON_XML, glyph) ? <Icon name={glyph as IconName} color={color} />
      : <Text style={[groupFont.section, { color }]}>{glyph}</Text>}
    <Text style={[groupFont.muted, styles.choiceLabel, active && ui.darkText]}>{label}</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  inviteMembers: { maxWidth: "50%" },
  cardSections: { gap: spacing.lg },
  section: { gap: spacing.sm },
  dateSelector: { minHeight: 44, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.lg },
  choice: { paddingHorizontal: spacing.xs, paddingVertical: spacing.md, alignItems: "center", justifyContent: "center", alignSelf: "stretch", flex: 1 },
  choiceLabel: { textAlign: "center" },
});
