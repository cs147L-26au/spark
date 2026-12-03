import { Stack } from "expo-router";
import { colors } from "../../theme";

/** Sign up + log in (Supabase accounts). */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.bg },
        animation: "slide_from_right",
      }}
    />
  );
}
