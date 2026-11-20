import { Tabs } from "expo-router";
import { Text, View, Platform, ColorValue } from "react-native";
import { useApp } from "../../state/AppStore";
import { colors } from "../../theme";

function TabIcon({ icon, color }: { icon: string; color: ColorValue }) {
  return <Text style={{ fontSize: 22, color }}>{icon}</Text>;
}

/** Calendar tab icon: a little bordered page with a header bar, tints like the rest. */
function CalendarTabIcon({ color }: { color: ColorValue }) {
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderWidth: 2,
        borderColor: color,
        borderRadius: 4,
        paddingTop: 3,
        alignItems: "center",
      }}
    >
      <View style={{ width: 11, height: 2, borderRadius: 1, backgroundColor: color }} />
    </View>
  );
}

/** Profile tab icon: the user's initial, so it reads as "you" and tints like the rest. */
function ProfileTabIcon({ color }: { color: ColorValue }) {
  const { onboarding } = useApp();
  const initial = onboarding.name.trim()[0]?.toUpperCase() || "?";
  return <Text style={{ fontSize: 20, fontWeight: "700", color }}>{initial}</Text>;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          borderTopColor: colors.border,
          height: Platform.OS === "ios" ? 86 : 64,
          paddingTop: 6,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <TabIcon icon="⌂" color={color} />,
        }}
      />
      <Tabs.Screen
        name="groups"
        options={{
          title: "Calendar",
          tabBarIcon: ({ color }) => <CalendarTabIcon color={color} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: "Discover",
          tabBarIcon: ({ color }) => <TabIcon icon="✦" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => <ProfileTabIcon color={color} />,
        }}
      />
      {/* Favorites is still a route (linked from the groups menu), just not a tab. */}
      <Tabs.Screen name="favorites" options={{ href: null }} />
    </Tabs>
  );
}
