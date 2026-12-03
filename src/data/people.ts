import { INTERESTS } from "./interests";

export type Person = {
  id: string;
  name: string;
  interest: string;
  icon: string;
  minsAgo: number;
  color: string;
};

const FIRST_NAMES = [
  "Maya", "Liam", "Priya", "Noah", "Sofia", "Ethan", "Zoe", "Aiden",
  "Nina", "Omar", "Lena", "Kai", "Ava", "Diego", "Ruby", "Theo",
  "Ivy", "Marcus", "Elena", "Sam", "Jade", "Leo", "Mira", "Tariq",
];

// Soft avatar background tints.
const AVATAR_COLORS = ["#E3ECFF", "#E2F5E8", "#FDECC2", "#F3E0FB", "#FDE2E4", "#DFF1F0"];

function hash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * Deterministically generates the people "checked in" at a space, so the list
 * is stable per place (no backend yet). Count matches the space's check-ins.
 */
export function getPeopleHere(seed: string, count: number): Person[] {
  const base = hash(seed);
  const n = Math.max(0, count);
  return Array.from({ length: n }).map((_, i) => {
    const h = hash(seed + ":" + i);
    const interest = INTERESTS[h % INTERESTS.length];
    return {
      id: seed + "-" + i,
      name: FIRST_NAMES[(base + i * 7) % FIRST_NAMES.length],
      interest: interest.label,
      icon: interest.icon,
      minsAgo: 3 + (h % 55),
      color: AVATAR_COLORS[(base + i) % AVATAR_COLORS.length],
    };
  });
}

// ---------------------------------------------------------------------------
// Check-in flow (Agent C): visibility, sparks, and roster helpers.
// Everything below is derived from stable hashes so the demo is repeatable.
// ---------------------------------------------------------------------------

/** Why a checked-in user is hidden from you (shown for transparency). */
export type HiddenReason =
  | "no check-in history"
  | "age range"
  | "no mutual friends"
  | "new account";

export const HIDDEN_REASONS: HiddenReason[] = [
  "no check-in history",
  "age range",
  "no mutual friends",
  "new account",
];

/** Which hidden reasons the viewer has turned on (Settings → Check-in visibility). */
export type VisibilityPrefs = Record<HiddenReason, boolean>;

/** The filters shown in Settings start on for the demo. */
export const DEFAULT_VISIBILITY_PREFS: VisibilityPrefs = {
  "no check-in history": true,
  "age range": false,
  "no mutual friends": true,
  "new account": true,
};

/**
 * Settings copy for each visibility filter, in display order. Each toggle is a
 * requirement ("Has …"): turning it on only shows people who meet it, so on is
 * always the safer choice. `reason` is what the hidden list shows when someone
 * doesn't meet it.
 */
export const VISIBILITY_FILTERS: { reason: HiddenReason; label: string; subtitle: string }[] = [
  {
    reason: "no check-in history",
    label: "Has check-in history",
    subtitle: "Only show people who've checked in before",
  },
  {
    reason: "no mutual friends",
    label: "Has mutual friends",
    subtitle: "Only show your friends and friends of friends",
  },
  {
    reason: "new account",
    label: "Has an account over a week old",
    subtitle: "Only show people who joined Spark more than a week ago",
  },
];

/** A checked-in user as shown on the "Other checked-in users" screen. */
export type CheckinPerson = Person & {
  /** Hidden by the viewer's visibility settings. */
  hidden?: boolean;
  hiddenReason?: HiddenReason;
  /** Anonymous handle shown instead of the name for hidden users. */
  username: string;
  /** Interest labels shown as chips. */
  interests: { id: string; label: string; shared: boolean }[];
};

/** Deterministic: does this person spark you back once you spark them? */
export function isMutualSpark(personId: string): boolean {
  return hash(personId + ":mutual") % 5 < 3; // ~60% so demos hit a match quickly
}

/** "1 minute ago" / "5 minutes ago" / "2 hours ago". */
export function minutesAgoLabel(minsAgo: number): string {
  if (minsAgo < 1) return "just now";
  if (minsAgo < 60) return `${minsAgo} ${minsAgo === 1 ? "minute" : "minutes"} ago`;
  const hours = Math.floor(minsAgo / 60);
  return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
}

/** "Checked in 1 minute ago" / "Checked in 2 hours ago". */
export function checkedInAgoLabel(minsAgo: number): string {
  return `Checked in ${minutesAgoLabel(minsAgo)}`;
}

/**
 * The checked-in roster for a space: the same people as `getPeopleHere`,
 * extended with visibility + interest chips. Interests that overlap with
 * `myInterestIds` are flagged `shared` (and one is guaranteed when possible),
 * so the list reflects the viewer's onboarding choices.
 */
export function getCheckinRoster(
  seed: string,
  count: number,
  myInterestIds: string[] = [],
  visibility: VisibilityPrefs = DEFAULT_VISIBILITY_PREFS
): CheckinPerson[] {
  return getPeopleHere(seed, count).map((p) => {
    const h = hash(p.id + ":roster");
    // Some people deterministically match a filter. They're hidden only while
    // that filter is on in the viewer's settings.
    const trait = h % 4 === 0 ? HIDDEN_REASONS[(h >>> 3) % HIDDEN_REASONS.length] : undefined;
    const hidden = trait !== undefined && visibility[trait];

    const ids = new Set<string>();
    if (myInterestIds.length > 0 && h % 3 !== 0) {
      ids.add(myInterestIds[h % myInterestIds.length]);
    }
    const target = 3 + (h % 2); // 3–4 chips
    for (let k = 0; ids.size < target && k < 12; k++) {
      ids.add(INTERESTS[hash(p.id + ":i" + k) % INTERESTS.length].id);
    }

    return {
      ...p,
      minsAgo: 1 + (h % 150),
      hidden,
      hiddenReason: hidden ? trait : undefined,
      username: `user_${10 + (h % 90)}`,
      interests: Array.from(ids).map((id) => ({
        id,
        label: INTERESTS.find((i) => i.id === id)?.label ?? id,
        shared: myInterestIds.includes(id),
      })),
    };
  });
}

/**
 * A real person checked in on another phone (Supabase presence), shaped like
 * a roster entry so the existing list + screens render them unchanged.
 * Live users are never hidden by visibility filters.
 */
export function liveToCheckinPerson(
  user: { id: string; name: string; interests: string[]; checkedInAt: number },
  myInterestIds: string[] = [],
  now: number = Date.now()
): CheckinPerson {
  const h = hash(user.id);
  const interest = INTERESTS.find((i) => i.id === user.interests[0]);
  return {
    id: user.id,
    name: user.name,
    interest: interest?.label ?? "",
    icon: interest?.icon ?? "",
    minsAgo: Math.max(0, Math.floor((now - user.checkedInAt) / 60000)),
    color: AVATAR_COLORS[h % AVATAR_COLORS.length],
    username: user.name,
    interests: user.interests.map((id) => ({
      id,
      label: INTERESTS.find((i) => i.id === id)?.label ?? id,
      shared: myInterestIds.includes(id),
    })),
  };
}
