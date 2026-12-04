import { FRIENDS, SELF, SOLO_GROUP } from "./friends";
import { SPACES, type Space } from "./spaces";

/** "YYYY-MM-DD" in the phone's local time. */
export function dateKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/** The phone's real today. Calendars open here, so they match the phone's calendar. */
export const DEMO_DATE = dateKey(new Date());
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
export const PLAN_TIME_CHOICES: ReadonlyArray<readonly [TimeOfDay, string]> = [
  ["Morning", "☀️"], ["Afternoon", "⛅"], ["Night", "🌙"],
];
/** What each mood reads as in the plan builder: always a verb phrase. */
export const MOOD_LABELS: Record<Mood, string> = {
  Work: "Getting work done",
  Creative: "Creating art",
  Exercise: "Working out",
  Meal: "Grabbing a bite",
  Party: "Partying",
  Other: "Something else",
};

export const PLAN_MOOD_CHOICES: ReadonlyArray<readonly [Mood, string]> = [
  ["Work", "📚"], ["Creative", "🎨"], ["Exercise", "🏃"],
  ["Meal", "🍽️"], ["Party", "🎉"], ["Other", "✨"],
];
export type AttendeeResponse = "invited" | "accepted" | "rejected";
export type Group = { id: string; name: string; memberIds: string[]; calendarId: string; description?: string };

export type PlanInput = {
  groupId: string;
  date: string;
  timeOfDay?: TimeOfDay;
  mood: Mood;
  joining: "Solo" | "Group";
  attendeeIds: string[];
  activity?: string;
  /** Every mood picked in the builder (multi-select). `mood` is the first one. */
  moods?: Mood[];
  /** Calendar-style fields from the plan builder. All optional so older plans still work. */
  title?: string;
  /** e.g. "10:00 AM" */
  startTime?: string;
  endTime?: string;
  /** IANA zone, e.g. "America/Los_Angeles". */
  timeZone?: string;
  repeat?: PlanRepeat;
  /** Key of `eventColors` in the theme. */
  color?: string;
  description?: string;
  /** Placeholder: other calendars to sync to (no real sync yet). */
  syncTo?: ExternalCalendar[];
};

export type PlanRepeat = "none" | "daily" | "weekly" | "monthly" | "yearly";
export const REPEAT_OPTIONS: ReadonlyArray<readonly [PlanRepeat, string]> = [
  ["none", "Does not repeat"], ["daily", "Every day"], ["weekly", "Every week"],
  ["monthly", "Every month"], ["yearly", "Every year"],
];

export type ExternalCalendar = "google" | "outlook" | "apple";
export const EXTERNAL_CALENDARS: ReadonlyArray<readonly [ExternalCalendar, string]> = [
  ["google", "Google Calendar"], ["outlook", "Outlook"], ["apple", "Apple Calendar"],
];

export const TIME_ZONES: ReadonlyArray<readonly [string, string]> = [
  ["America/Los_Angeles", "Pacific Time"], ["America/Denver", "Mountain Time"],
  ["America/Chicago", "Central Time"], ["America/New_York", "Eastern Time"],
  ["Pacific/Honolulu", "Hawaii Time"], ["Europe/London", "London"], ["Asia/Tokyo", "Tokyo"],
];

/** Every 15 minutes, "12:00 AM" to "11:45 PM". */
export const TIME_OPTIONS: string[] = Array.from({ length: 96 }, (_, i) => {
  const h = Math.floor(i / 4);
  const m = (i % 4) * 15;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
});

/** "10:30 AM" → minutes after midnight (630). Undefined if it isn't a valid time. */
export function parseTime(value: string): number | undefined {
  const match = /^(1[0-2]|0?[1-9]):([0-5]\d)\s*(AM|PM)/i.exec(value.trim());
  if (!match) return undefined;
  const hour = Number(match[1]) % 12 + (match[3].toUpperCase() === "PM" ? 12 : 0);
  return hour * 60 + Number(match[2]);
}

/** Minutes after midnight → "10:30 AM". Wraps past midnight. */
export function formatTime(minutes: number): string {
  const total = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

function timeOfDayFor(time: string): TimeOfDay {
  const minutes = parseTime(time) ?? 12 * 60;
  return minutes < 12 * 60 ? "Morning" : minutes < 17 * 60 ? "Afternoon" : "Night";
}

export type Plan = PlanInput & {
  id: string;
  title: string;
  time: string;
  placeId: string;
  place: Space;
  location?: string;
  notes: string;
  invitePending?: boolean;
  attendeeResponses?: Partial<Record<string, AttendeeResponse>>;
};

export type PlanDetails = Pick<Plan,
  "title" | "date" | "time" | "startTime" | "endTime" | "timeOfDay" | "timeZone" | "repeat" |
  "mood" | "moods" | "activity" | "color" | "description" | "syncTo" | "location" | "notes" | "place" | "placeId"
>;

export const SOLO_CALENDAR: Group = { id: SOLO_GROUP, name: "My Solo Group", memberIds: [SELF], calendarId: SOLO_GROUP };

export const GROUPS: Group[] = [
  SOLO_CALENDAR,
  { id: "rebecca", name: "Katherine + Rebecca", memberIds: [SELF, FRIENDS[0].id], calendarId: "rebecca" },
  { id: "cs147", name: "CS 147 Group", memberIds: [SELF, ...FRIENDS.map(({ id }) => id)], calendarId: "cs147" },
];

export const GROUP_INVITES = [
  { id: "weekend-walks", name: "Weekend Walks", inviterId: FRIENDS[0].id, memberIds: [FRIENDS[0].id, FRIENDS[1].id] },
  { id: "study-circle", name: "Study Circle", inviterId: FRIENDS[2].id, memberIds: [FRIENDS[1].id, FRIENDS[2].id] },
  { id: "board-games", name: "Board Game Night", inviterId: FRIENDS[1].id, memberIds: [FRIENDS[1].id, FRIENDS[0].id, FRIENDS[2].id] },
  { id: "sketch-club", name: "Sunday Sketch Club", inviterId: FRIENDS[0].id, memberIds: [FRIENDS[0].id] },
];

export const GROUP_INVITE_RESPONSES: Record<string, Record<string, "invited" | "declined">> = {
  rebecca: { [FRIENDS[2].id]: "declined" },
};

const SEED_COLORS = ["red", "orange", "yellow", "green", "blue", "purple"] as const;
const EXTRA_TEMPLATES: ReadonlyArray<{ title: string; mood: Mood; timeOfDay: TimeOfDay; time: string; space: number }> = [
  { title: "Coffee and catch-up", mood: "Meal", timeOfDay: "Morning", time: "9:00 AM", space: 0 },
  { title: "Library study session", mood: "Work", timeOfDay: "Afternoon", time: "1:00 PM", space: 1 },
  { title: "Park picnic", mood: "Meal", timeOfDay: "Afternoon", time: "12:30 PM", space: 2 },
  { title: "Sketching in the park", mood: "Creative", timeOfDay: "Afternoon", time: "3:00 PM", space: 2 },
  { title: "Evening run", mood: "Exercise", timeOfDay: "Night", time: "6:30 PM", space: 2 },
  { title: "Bookstore browse", mood: "Other", timeOfDay: "Afternoon", time: "4:00 PM", space: 1 },
  { title: "Dinner out", mood: "Meal", timeOfDay: "Night", time: "7:30 PM", space: 0 },
];

function seedHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * 5 extra events per calendar, on different days of the current month (never today,
 * which has the hand-written seeds). Picked by a stable hash, so they don't move on reload.
 */
function extraPlans(group: Group): Plan[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const length = new Date(year, month + 1, 0).getDate();
  const days = new Set<number>();
  for (let i = 0; days.size < 5 && i < 50; i++) {
    const day = 1 + (seedHash(`${group.id}:day:${i}`) % length);
    if (day !== now.getDate()) days.add(day);
  }
  const friends = group.memberIds.filter((id) => id !== SELF);
  return [...days].map((day, i) => {
    const h = seedHash(`${group.id}:plan:${i}`);
    const t = EXTRA_TEMPLATES[h % EXTRA_TEMPLATES.length];
    const place = SPACES[t.space % SPACES.length];
    return {
      id: `${group.id}-seed-${i}`, groupId: group.id, date: dateKey(new Date(year, month, day)),
      title: t.title, timeOfDay: t.timeOfDay, time: t.time, mood: t.mood,
      joining: friends.length ? "Group" : "Solo", attendeeIds: friends,
      placeId: place.id, place, notes: "", color: SEED_COLORS[(h >>> 4) % SEED_COLORS.length],
    };
  });
}

export const SEED_PLANS: Plan[] = [
  ...GROUPS.flatMap(extraPlans),
  // Plans with friends live on group calendars. The solo calendar only has solo plans.
  {
    id: "coffee-invite", groupId: "rebecca", date: DEMO_DATE, title: "Coffee with Rebecca",
    timeOfDay: "Afternoon", time: "2:00 PM", mood: "Meal", joining: "Group",
    attendeeIds: [FRIENDS[0].id], placeId: SPACES[0].id, place: SPACES[0], notes: "", invitePending: true, color: "orange",
  },
  {
    id: "volleyball", groupId: "cs147", date: DEMO_DATE, title: "Volleyball Practice",
    timeOfDay: "Morning", time: "10:00 AM", mood: "Exercise", joining: "Group",
    attendeeIds: FRIENDS.map(({ id }) => id), placeId: SPACES[2].id, place: SPACES[2], notes: "", color: "green",
    attendeeResponses: { [FRIENDS[0].id]: "accepted", [FRIENDS[2].id]: "rejected" },
  },
  {
    id: "study", groupId: SOLO_GROUP, date: DEMO_DATE, title: "Study",
    timeOfDay: "Afternoon", time: "5:30 PM", mood: "Work", joining: "Solo",
    attendeeIds: [], placeId: SPACES[1].id, place: SPACES[1], notes: "", color: "blue",
  },
  {
    id: "morning-walk", groupId: SOLO_GROUP, date: DEMO_DATE, title: "Morning Walk",
    timeOfDay: "Morning", time: "8:30 AM", mood: "Exercise", joining: "Solo",
    attendeeIds: [], placeId: SPACES[2].id, place: SPACES[2], notes: "", color: "purple",
  },
];

export function planSchedule(input: PlanInput) {
  const timeOfDay = input.timeOfDay ?? (input.startTime ? timeOfDayFor(input.startTime)
    : input.mood === "Meal" ? "Morning" : "Afternoon");
  const time = input.startTime
    ? input.endTime ? `${input.startTime} – ${input.endTime}` : input.startTime
    : { Morning: "8:30 AM", Afternoon: "2:00 PM", Night: "7:00 PM" }[timeOfDay];
  const title = input.title?.trim() || (input.mood === "Meal"
    ? { Morning: "Breakfast", Afternoon: "Lunch", Night: "Dinner" }[timeOfDay]
    : input.activity || input.mood);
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
