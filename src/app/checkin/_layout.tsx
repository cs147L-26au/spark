import { Stack } from "expo-router";
import { colors } from "../../theme";

/** Check-in → spark → meetup flow (Agent C). */
export default function CheckinLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: "slide_from_right",
      }}
    >
      {/* Once a meetup starts, swiping back shouldn't drop you mid-flow. */}
      <Stack.Screen name="find" options={{ gestureEnabled: false }} />
      <Stack.Screen name="ideas" options={{ gestureEnabled: false }} />
      <Stack.Screen name="ended" options={{ gestureEnabled: false }} />
      <Stack.Screen name="success" options={{ gestureEnabled: false }} />
    </Stack>
  );
}
