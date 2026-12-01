import { minutesAgoLabel } from "./people";
/**
 * Meetup ideas + records for the check-in → spark → meetup flow (Agent C).
 * Ideas are keyed by space type so suggestions fit the place you're in.
 */

export type MeetupRecord = {
  id: string;
  spaceId: string;
  spaceName: string;
  spaceType: string;
  personId: string;
  personName: string;
  ideasCompleted: string[];
  ideasTotal: number;
  endedAt: number; // epoch ms
};

const IDEAS_BY_TYPE: Record<string, string[]> = {
  cafe: [
    "Give drink recommendations",
    "Discuss hot versus cold drinks",
    "Share favorite seasonal drinks",
    "Order each other a surprise drink",
  ],
  library: [
    "Swap your current reads",
    "Recommend a book that changed your mind",
    "Find the oddest title on the nearest shelf",
    "Set up a co-working session",
  ],
  park: [
    "Take a lap around the park",
    "Find the best bench for people-watching",
    "Spot as many dogs as you can",
    "Share your favorite outdoor spots nearby",
  ],
  studio: [
    "Show each other what you're working on",
    "Trade one tip from your craft",
    "Sketch each other in 2 minutes",
    "Plan a small collaboration",
  ],
};

const DEFAULT_IDEAS = [
  "Share what brought you here today",
  "Swap a local recommendation",
  "Find one interest you have in common",
  "Take a short walk together",
];

export function getMeetupIdeas(spaceType: string | undefined): string[] {
  const key = (spaceType ?? "").toLowerCase();
  const match = Object.keys(IDEAS_BY_TYPE).find((k) => key.includes(k));
  return match ? IDEAS_BY_TYPE[match] : DEFAULT_IDEAS;
}

/** "Just now" / "5 minutes ago" / "2 hours ago" / "March 3". */
export function endedAgoLabel(endedAt: number, now = Date.now()): string {
  const mins = Math.floor((now - endedAt) / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60 * 24) return minutesAgoLabel(mins);
  return new Date(endedAt).toLocaleDateString(undefined, { month: "long", day: "numeric" });
}

/** "Just now · 2 ideas completed". */
export function meetupSummary(m: MeetupRecord): string {
  const n = m.ideasCompleted.length;
  return `${endedAgoLabel(m.endedAt)} · ${n} ${n === 1 ? "idea" : "ideas"} completed`;
}
