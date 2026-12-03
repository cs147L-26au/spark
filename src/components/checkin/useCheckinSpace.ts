import { useRef } from "react";
import { useLocalSearchParams } from "expo-router";
import { useApp } from "../../state/AppStore";
import { getCheckinRoster, liveToCheckinPerson, type CheckinPerson } from "../../data/people";

/** Reads the `spaceId` (and optional `personId`) params shared by every check-in screen. */
export function useCheckinParams() {
  const params = useLocalSearchParams<{ spaceId?: string; personId?: string; meetupId?: string }>();
  const { findSpace } = useApp();
  const spaceId = String(params.spaceId ?? "");
  return {
    spaceId,
    space: findSpace(spaceId),
    personId: params.personId ? String(params.personId) : undefined,
    meetupId: params.meetupId ? String(params.meetupId) : undefined,
  };
}

/**
 * The checked-in person named by the `personId` param: a live person from
 * another phone, or a demo person from the deterministic roster. A live person
 * is remembered after they check out, so the screen can still show their name.
 */
export function useCheckinPerson() {
  const p = useCheckinParams();
  const { onboarding, visibilityPrefs, liveUsersAt } = useApp();
  const live = p.personId ? liveUsersAt(p.spaceId).find((u) => u.id === p.personId) : undefined;
  const person = live
    ? liveToCheckinPerson(live, onboarding.interests)
    : p.space && p.personId
    ? getCheckinRoster(p.space.id, p.space.checkins, onboarding.interests, visibilityPrefs).find(
        (x) => x.id === p.personId
      )
    : undefined;
  const last = useRef<CheckinPerson | undefined>(undefined);
  if (person) last.current = person;
  const sticky = person ?? (last.current?.id === p.personId ? last.current : undefined);
  return { ...p, person: sticky, isHere: !!person };
}
