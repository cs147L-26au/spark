import { supabase } from "./supabase";

/** The onboarding answers saved per login (`public.profiles`, see supabase/profiles.sql). */
export type Profile = {
  name: string;
  username: string;
  interests: string[];
  preferences: { environment: number; activity: number; social: number };
  city: string;
};

type ProfileRow = Profile & { id: string };

const NOT_CONFIGURED = "Accounts aren't set up yet. Try again later.";

/** Turns Supabase's error text into short, friendly copy. */
function friendly(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login")) return "That email or password doesn't match.";
  if (m.includes("already registered")) return "That email already has an account. Try logging in.";
  if (m.includes("password")) return "Use a password with at least 6 characters.";
  if (m.includes("email")) return "Please enter a valid email.";
  if (m.includes("network") || m.includes("fetch")) return "Couldn't connect. Check your internet.";
  return message;
}

/**
 * Creates an account. `needsConfirm` is true when the project still has
 * "Confirm email" on, so there's no session until they click the email link.
 */
export async function signUp(
  email: string,
  password: string
): Promise<{ userId?: string; needsConfirm?: boolean; error?: string }> {
  if (!supabase) return { error: NOT_CONFIGURED };
  const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
  if (error) return { error: friendly(error.message) };
  if (!data.session || !data.user) return { needsConfirm: true };
  return { userId: data.user.id };
}

export async function logIn(
  email: string,
  password: string
): Promise<{ userId?: string; error?: string }> {
  if (!supabase) return { error: NOT_CONFIGURED };
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  if (error || !data.user) return { error: friendly(error?.message ?? "Couldn't log in.") };
  return { userId: data.user.id };
}

export async function logOut(): Promise<void> {
  await supabase?.auth.signOut();
}

/** The saved profile, or null if they never finished onboarding. */
export async function loadProfile(userId: string): Promise<Profile | null> {
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("profiles")
    .select("name, username, interests, preferences, city")
    .eq("id", userId)
    .maybeSingle<Profile>();
  if (error) throw new Error(friendly(error.message));
  return data ?? null;
}

export async function saveProfile(userId: string, profile: Profile): Promise<void> {
  if (!supabase) return;
  const row: ProfileRow = { id: userId, ...profile };
  const { error } = await supabase
    .from("profiles")
    .upsert({ ...row, updated_at: new Date().toISOString() });
  if (error) throw new Error(friendly(error.message));
}

export async function deleteProfile(userId: string): Promise<void> {
  if (!supabase) return;
  await supabase.from("profiles").delete().eq("id", userId);
}
