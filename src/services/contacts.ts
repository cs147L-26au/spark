import type { Friend } from "../data/friends";
import { eventColors } from "../theme";

export type ContactsResult =
  | { status: "ok"; people: Friend[] }
  | { status: "denied" }
  | { status: "unavailable" };

const PALETTE = Object.values(eventColors);

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Reads the phone's contacts as possible friends (asks permission first).
 * expo-contacts runs in Expo Go. It's loaded lazily so a dev build made before it
 * was added reports "unavailable" instead of crashing.
 */
export async function loadContacts(): Promise<ContactsResult> {
  try {
    const Contacts = await import("expo-contacts/legacy");
    const { status } = await Contacts.requestPermissionsAsync();
    if (status !== "granted") return { status: "denied" };
    const { data } = await Contacts.getContactsAsync({
      fields: [Contacts.Fields.Name, Contacts.Fields.Image],
      sort: Contacts.SortTypes.FirstName,
    });
    const people = data
      .filter((c) => c.name?.trim())
      .map((c): Friend => {
        const id = `contact-${c.id ?? c.name}`;
        return {
          id,
          name: c.name.trim(),
          color: PALETTE[hash(id) % PALETTE.length],
          photoUri: c.image?.uri,
        };
      });
    return { status: "ok", people };
  } catch {
    return { status: "unavailable" };
  }
}
