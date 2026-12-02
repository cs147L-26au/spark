import { useLocalSearchParams } from "expo-router";
import { useApp } from "../../state/AppStore";
import { getCheckinRoster } from "../../data/people";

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

/** The checked-in person named by the `personId` param (deterministic roster lookup). */
export function useCheckinPerson() {
  const p = useCheckinParams();
  const { onboarding, visibilityPrefs } = useApp();
  const person = p.space && p.personId
    ? getCheckinRoster(p.space.id, p.space.checkins, onboarding.interests, visibilityPrefs).find(
        (x) => x.id === p.personId
      )
    : undefined;
  return { ...p, person };
}
