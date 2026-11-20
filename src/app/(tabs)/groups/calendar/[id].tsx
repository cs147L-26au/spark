import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { Tag } from "../../../../components/Tag";
import { DEMO_DATE } from "../../../../data/plans";
import { useApp } from "../../../../state/AppStore";
import { font } from "../../../../theme";
import { CalendarGrid, dateFromKey, GroupsScreen, Icon, InviteDialog, Pill, TextDialog, ui } from "../_layout";

export default function CalendarScreen() {
  const { id, date } = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const { groups, friends, plans, renameGroup, inviteToGroup } = useApp();
  const group = groups.find((entry) => entry.id === id);
  const [selected, setSelected] = useState(date ?? DEMO_DATE);
  const [dialog, setDialog] = useState<"name" | "invite">();
  useEffect(() => { if (date) setSelected(date); }, [date]);

  if (!group) return <GroupsScreen back="My Groups"><Text style={font.body}>Calendar unavailable.</Text></GroupsScreen>;
  const dayPlans = plans.filter((plan) => plan.groupId === group.id && plan.date === selected);
  return <GroupsScreen back="My Groups">
    <View style={ui.row}>
      <Text accessibilityRole="header" style={font.h1}>{group.name}</Text>
      {id.startsWith("group-") && <Icon label="Rename calendar" glyph="✎" onPress={() => setDialog("name")} />}
    </View>
    <View style={[ui.row, ui.wrap]}>
      <Pill label="+ New Plan" onPress={() => router.push({ pathname: "/groups/builder", params: { id, date: selected } })} />
      <Pill label="+ Invite to Calendar" onPress={() => setDialog("invite")} />
    </View>
    <CalendarGrid selected={selected} choose={setSelected} />
    <Text accessibilityRole="header" style={font.title}>{dateFromKey(selected).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</Text>
    {dayPlans.map((plan) => (
      <Pressable key={plan.id} style={ui.card} accessibilityRole="button"
        onPress={() => router.push({ pathname: "/groups/event/[id]", params: { id: plan.id } })}>
        <Text style={font.title}>{plan.title}</Text>
        <Text style={font.caption}>{plan.time} · {plan.place.name}</Text>
        {plan.attendeeIds.length > 0 && <View style={[ui.row, ui.wrap]}>
          {friends.filter((friend) => plan.attendeeIds.includes(friend.id)).map(({ id: friendId, name }) => <Tag key={friendId} label={name} />)}
        </View>}
      </Pressable>
    ))}
    {dialog === "name" && <TextDialog placeholder="Name your new calendar" initial={group.name === "New Group" ? "" : group.name}
      save={(name) => renameGroup(id, name)} close={() => setDialog(undefined)} />}
    {dialog === "invite" && <InviteDialog selected={group.memberIds} invite={(friendId) => inviteToGroup(id, friendId)} close={() => setDialog(undefined)} />}
  </GroupsScreen>;
}
