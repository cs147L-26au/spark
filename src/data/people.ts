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
