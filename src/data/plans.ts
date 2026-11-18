import { FRIENDS, SELF, SOLO_GROUP } from "./friends";
import { SPACES, type Space } from "./spaces";

export const DEMO_DATE = "2026-10-18";
export const MOOD_TYPES = {
  Work: ["Library", "Cafe", "Bookstore"],
  Creative: ["Studio", "Gallery", "Bookstore"],
  Exercise: ["Park", "Gym"],
  Meal: ["Cafe", "Restaurant"],
  Party: ["Community", "Restaurant", "Park"],
  Other: [],
} satisfies Record<string, string[]>;
export type Mood = keyof typeof MOOD_TYPES;
export type TimeOfDay = "Morning" | "Afternoon" | "Night";
export type Group = { id: string; name: string; memberIds: string[]; calendarId: string };

export type PlanInput = {
  groupId: string;
  date: string;
  timeOfDay?: TimeOfDay;
  mood: Mood;
  joining: "Solo" | "Group";
  attendeeIds: string[];
  activity?: string;
};

export type Plan = PlanInput & {
  id: string;
  title: string;
  time: string;
  placeId: string;
  place: Space;
  notes: string;
};

export const GROUPS: Group[] = [
  { id: SOLO_GROUP, name: "My Solo Calendar", memberIds: [SELF], calendarId: SOLO_GROUP },
  { id: "rebecca", name: "Katherine + Rebecca", memberIds: [SELF, FRIENDS[0].id], calendarId: "rebecca" },
  { id: "cs147", name: "CS 147 Group", memberIds: [SELF, ...FRIENDS.map(({ id }) => id)], calendarId: "cs147" },
];

export const SEED_PLANS: Plan[] = [
  {
    id: "volleyball", groupId: SOLO_GROUP, date: DEMO_DATE, title: "Volleyball Practice",
    timeOfDay: "Morning", time: "10:00 AM", mood: "Exercise", joining: "Group",
    attendeeIds: [FRIENDS[0].id], placeId: SPACES[2].id, place: SPACES[2], notes: "",
  },
  {
    id: "study", groupId: SOLO_GROUP, date: DEMO_DATE, title: "Study",
    timeOfDay: "Afternoon", time: "5:30 PM", mood: "Work", joining: "Solo",
    attendeeIds: [], placeId: SPACES[1].id, place: SPACES[1], notes: "",
  },
];

export function planSchedule(input: PlanInput) {
  const timeOfDay = input.timeOfDay ?? (input.mood === "Meal" ? "Morning" : "Afternoon");
  const time = { Morning: "8:30 AM", Afternoon: "2:00 PM", Night: "7:00 PM" }[timeOfDay];
  const title = input.mood === "Meal"
    ? { Morning: "Breakfast", Afternoon: "Lunch", Night: "Dinner" }[timeOfDay]
    : input.activity || input.mood;
  return { timeOfDay, time, title };
}

const preferenceByType: Record<string, [number, number, number]> = {
  Library: [0, 0, 0], Bookstore: [0, 0, 0], Cafe: [1, 0, 1],
  Restaurant: [1, 0, 2], Park: [1, 2, 1], Gym: [2, 2, 1],
  Studio: [1, 1, 1], Gallery: [0, 0, 1], Community: [2, 1, 2],
};

export function suggestSpaces(
  spaces: Space[], mood: Mood, interests: string[],
  preferences: { environment: number; activity: number; social: number },
  favorites: string[],
): Space[] {
  const types: readonly string[] = MOOD_TYPES[mood];
  const matches = spaces.filter(({ type }) => types.length === 0 || types.includes(type));
  const mockMatches = SPACES.filter(({ type }) => types.includes(type));
  const candidates = matches.length ? matches : mockMatches;
  return candidates.map((space) => {
    const [environment, activity, social] = preferenceByType[space.type] ?? [1, 1, 1];
    const words = `${space.type} ${space.tags.map(({ label }) => label).join(" ")} ${space.description}`.toLowerCase();
    const interestScore = interests.filter((id) => words.includes(id.toLowerCase().replace(/-/g, " "))).length;
    const fit = Math.abs(environment - preferences.environment)
      + Math.abs(activity - preferences.activity) + Math.abs(social - preferences.social);
    return { space, score: interestScore * 2 + Number(favorites.includes(space.id)) - fit };
  }).sort((a, b) => b.score - a.score).map(({ space }) => space);
}
