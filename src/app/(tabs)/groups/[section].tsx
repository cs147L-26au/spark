import { useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import { Tag } from "../../../components/Tag";
import { INTERESTS } from "../../../data/interests";
import { useApp } from "../../../state/AppStore";
import { font } from "../../../theme";
import { GroupsScreen, ui } from "./_layout";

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
    <Text accessibilityRole="header" style={font.h1}>{title ?? "Page unavailable"}</Text>
    {section === "profile" && <View style={ui.card}>
      <Text style={font.title}>{onboarding.name || "Spark member"}</Text>
      {!!onboarding.username && <Text style={font.caption}>@{onboarding.username}</Text>}
      {!!onboarding.city && <Text style={font.body}>{onboarding.city}</Text>}
      <View style={[ui.row, ui.wrap]}>
        {INTERESTS.filter(({ id }) => onboarding.interests.includes(id)).map(({ id, label }) => <Tag key={id} label={label} />)}
      </View>
    </View>}
    {section === "friends" && friends.map(({ id, name, color }) => <View key={id} style={[ui.card, ui.row]}>
      <View style={[ui.avatar, { backgroundColor: color }]} /><Text style={font.body}>{name}</Text>
    </View>)}
    {section === "notifications" && <Text style={font.body}>No notifications yet.</Text>}
    {section === "settings" && <View style={ui.card}>
      <Text style={font.title}>Your preferences</Text>
      <Text style={font.body}>Environment · {preferenceLabel(onboarding.preferences.environment, ["Relaxed", "Balanced", "Energetic"])}</Text>
      <Text style={font.body}>Activity · {preferenceLabel(onboarding.preferences.activity, ["Low", "Medium", "High"])}</Text>
      <Text style={font.body}>Social · {preferenceLabel(onboarding.preferences.social, ["No", "Maybe", "Yes"])}</Text>
    </View>}
    {section === "help" && <View style={ui.card}>
      <Text style={font.title}>Planning with Spark</Text>
      <Text style={font.body}>Open a calendar from My Groups, then tap New Plan. Pick an activity and who’s joining to see nearby spaces you can add to your calendar.</Text>
    </View>}
  </GroupsScreen>;
}

function preferenceLabel(value: number, options: [string, string, string]) {
  return options[Math.max(0, Math.min(2, Math.round(value)))];
}
