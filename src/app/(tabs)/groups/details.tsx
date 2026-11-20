import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Text, View } from "react-native";
import { Tag } from "../../../components/Tag";
import { MOOD_TYPES, type PlanInput } from "../../../data/plans";
import { useApp } from "../../../state/AppStore";
import { font } from "../../../theme";
import { dateFromKey, GroupsScreen, Pager, PlaceTile, PrimaryAction, ui } from "./_layout";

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
  const { draft } = useLocalSearchParams<{ draft?: string }>();
  const router = useRouter();
  const { groups, friends, generatePlan, isFavorite, addPlanToCalendar } = useApp();
  const input = readDraft(draft);
  const [suggestions] = useState(() => input ? generatePlan(input) : []);
  const [page, setPage] = useState(0);
  const [selectedId, setSelected] = useState<string>();
  const saved = useRef(false);
  const selected = suggestions.find(({ id }) => id === selectedId);
  const count = Math.ceil(suggestions.length / PAGE_SIZE);

  if (!input || !groups.some(({ id }) => id === input.groupId)) {
    return <GroupsScreen back="Plan Details"><Text style={font.body}>Plan details unavailable.</Text></GroupsScreen>;
  }

  return <GroupsScreen back="Plan Details" footer={selected && <PrimaryAction label="Add to calendar" onPress={() => {
    if (saved.current) return;
    saved.current = true;
    const id = addPlanToCalendar(input, selected);
    router.replace({ pathname: "/groups/event/[id]", params: { id, added: "1" } });
  }} />}>
    <Text accessibilityRole="header" style={font.h2}>Let's make some plans!</Text>
    <View style={ui.card}>
      <Text style={font.title}>{dateFromKey(input.date).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</Text>
      <View style={[ui.row, ui.wrap]}><Tag label={input.mood} /><Tag label={input.joining} /></View>
      {input.attendeeIds.length > 0 && <View style={[ui.row, ui.wrap]}>
        {friends.filter(({ id }) => input.attendeeIds.includes(id)).map(({ id, name }) => <Tag key={id} label={`✓ ${name}`} tone="green" />)}
      </View>}
    </View>
    {suggestions.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map((space) => (
      <PlaceTile key={space.id} space={space} selected={space.id === selectedId}
        favorite={isFavorite(space.id)} onPress={() => setSelected(space.id)} />
    ))}
    {count > 1 && <Pager page={page} count={count} onChange={setPage} />}
    {!count && <Text style={font.caption}>No places match this plan.</Text>}
  </GroupsScreen>;
}
