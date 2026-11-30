import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { INTERESTS } from "../../../data/interests";
import { useApp } from "../../../state/AppStore";
import { GroupTag, groupFont, GroupsScreen, GroupsTitle, InviteeTag, PersonName, ui } from "./_layout";

const sectionTitles = {
  profile: "My Profile",
  friends: "My Friends",
  notifications: "Notifications",
  settings: "Settings",
  help: "Help & Feedback",
};

export default function MenuScreen() {
  const { section } = useLocalSearchParams<{ section: string }>();
  const { friends, onboarding } = useApp();
  const title = sectionTitles[section as keyof typeof sectionTitles];
  return <GroupsScreen back="My Groups">
    <GroupsTitle>{title ?? "Page unavailable"}</GroupsTitle>
    {section === "profile" && <View style={ui.card}>
      <PersonName name={onboarding.name || "Spark member"} />
      {!!onboarding.username && <Text style={groupFont.muted}>@{onboarding.username}</Text>}
      {!!onboarding.city && <Text style={groupFont.body}>{onboarding.city}</Text>}
      <View style={[ui.row, ui.wrap]}>
        {INTERESTS.filter(({ id }) => onboarding.interests.includes(id)).map(({ id, label }) => <GroupTag key={id} label={label} />)}
      </View>
    </View>}
    {section === "friends" && friends.map((friend) => <View key={friend.id} style={ui.card}>
      <InviteeTag friend={friend} />
    </View>)}
    {section === "notifications" && <Text style={groupFont.body}>No notifications yet.</Text>}
    {section === "settings" && <View style={ui.card}>
      <Text style={groupFont.section}>Your preferences</Text>
      <Text style={groupFont.body}>Environment · {preferenceLabel(onboarding.preferences.environment, ["Relaxed", "Balanced", "Energetic"])}</Text>
      <Text style={groupFont.body}>Activity · {preferenceLabel(onboarding.preferences.activity, ["Low", "Medium", "High"])}</Text>
      <Text style={groupFont.body}>Social · {preferenceLabel(onboarding.preferences.social, ["No", "Maybe", "Yes"])}</Text>
    </View>}
    {section === "help" && <View style={ui.card}>
      <Text style={groupFont.section}>Planning with Spark</Text>
      <Text style={groupFont.body}>Open a group from My Groups, then tap New Plan. Pick an activity and who’s joining to see nearby spaces you can add to your group.</Text>
    </View>}
  </GroupsScreen>;
}

function preferenceLabel(value: number, options: [string, string, string]) {
  return options[Math.max(0, Math.min(2, Math.round(value)))];
}
