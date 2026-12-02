import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { SPACES, type Space } from "../data/spaces";
import {
  DEFAULT_VISIBILITY_PREFS,
  isMutualSpark,
  type HiddenReason,
  type VisibilityPrefs,
} from "../data/people";
import type { MeetupRecord } from "../data/meetups";
import { getUserLocation, geocodeCity, type Coords, type LocationResult } from "../services/location";
import { fetchNearbySpaces, hasPlacesKey } from "../services/places";
import { FRIENDS, SELF, type Friend } from "../data/friends";
import { GROUPS, SEED_PLANS, planSchedule, suggestSpaces, type Group, type Plan, type PlanInput } from "../data/plans";
import { getPlaceholderSpace } from "../data/homeSections";

/**
 * Lightweight in-memory store for the prototype. Holds onboarding answers,
 * the user's location, the (real or mock) nearby spaces, and favorites /
 * check-ins. Resets on app reload (fine for a demo).
 */

export type Preferences = {
  environment: number; // 0 Relaxed · 1 Balanced · 2 Energetic
  activity: number; // 0 Low · 1 Medium · 2 High
  social: number; // 0 No · 1 Maybe · 2 Yes
};

type OnboardingData = {
  name: string;
  username: string;
  interests: string[];
  preferences: Preferences;
  city: string;
  photoUri: string | null;
};

export type SpacesSource = "mock" | "live";

type AppContextValue = {
  onboarding: OnboardingData;
  setName: (name: string) => void;
  setUsername: (username: string) => void;
  toggleInterest: (id: string) => void;
  setInterests: (ids: string[]) => void;
  setPreference: (key: keyof Preferences, value: number) => void;
  setCity: (city: string) => void;
  setPhoto: (uri: string | null) => void;

  // Location + live spaces
  coords: Coords | null;
  requestLocation: () => Promise<LocationResult>;
  /** Geocode a typed city into real coords so suggestions use it (not GPS). */
  resolveCity: (city: string, coords?: Coords) => Promise<boolean>;
  spaces: Space[];
  spacesSource: SpacesSource;
  spacesLoading: boolean;
  spacesError: string | null;
  refreshSpaces: () => Promise<void>;
  findSpace: (id: string) => Space | undefined;

  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;

  checkedIn: string[];
  isCheckedIn: (id: string) => boolean;
  toggleCheckIn: (id: string) => void;

  // Check-in → spark → meetup flow (Agent C)
  hasSeenCheckinIntro: boolean;
  markCheckinIntroSeen: () => void;
  /** Sparks you've sent, keyed by spaceId → personIds. */
  sparks: Record<string, string[]>;
  sendSpark: (spaceId: string, personId: string) => void;
  hasSparked: (personId: string) => boolean;
  /** True once you've sparked them AND they (deterministically) spark back. */
  isMutual: (personId: string) => boolean;
  meetups: MeetupRecord[];
  addMeetup: (record: Omit<MeetupRecord, "id" | "endedAt">) => MeetupRecord;
  groups: Group[];
  friends: Friend[];
  /** Adds friends (e.g. from the phone's contacts). Skips ids already added. */
  addFriends: (people: Friend[]) => void;
  plans: Plan[];
  /** Adds a group. Details are optional so a bare call still makes "New Group". */
  createGroup: (details?: { name?: string; memberIds?: string[]; description?: string }) => string;
  renameGroup: (id: string, name: string) => void;
  inviteToGroup: (id: string, friendId: string) => void;
  generatePlan: (input: PlanInput) => Space[];
  addPlanToCalendar: (input: PlanInput, place: Space) => string;
  inviteToPlan: (id: string, friendId: string) => void;
  updatePlanNotes: (id: string, notes: string) => void;

  // Profile → Settings
  notificationPrefs: NotificationPrefs;
  setNotificationPref: (key: NotificationKey, on: boolean) => void;
  /** No backend: "deleting" the account resets all in-memory state. */
  deleteAccount: () => void;

  // Settings → Check-in visibility (Agent C): who's hidden on "Other checked-in users".
  visibilityPrefs: VisibilityPrefs;
  setVisibilityPref: (reason: HiddenReason, on: boolean) => void;
};

export type NotificationKey = "sparks" | "mutualSparks" | "planReminders" | "groupInvites" | "nearby";
export type NotificationPrefs = Record<NotificationKey, boolean>;

const defaultNotificationPrefs: NotificationPrefs = {
  sparks: true,
  mutualSparks: true,
  planReminders: true,
  groupInvites: true,
  nearby: false,
};

const defaultOnboarding: OnboardingData = {
  name: "",
  username: "",
  interests: [],
  preferences: { environment: 1, activity: 1, social: 1 },
  city: "",
  photoUri: null,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [onboarding, setOnboarding] = useState<OnboardingData>(defaultOnboarding);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [spaces, setSpaces] = useState<Space[]>(SPACES);
  const [spacesSource, setSpacesSource] = useState<SpacesSource>("mock");
  const [spacesLoading, setSpacesLoading] = useState(false);
  const [spacesError, setSpacesError] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(["library-xyz"]);
  const [checkedIn, setCheckedIn] = useState<string[]>([]);
  const [hasSeenCheckinIntro, setHasSeenCheckinIntro] = useState(false);
  const [sparks, setSparks] = useState<Record<string, string[]>>({});
  const [meetups, setMeetups] = useState<MeetupRecord[]>([]);
  const [groups, setGroups] = useState(GROUPS);
  const [plans, setPlans] = useState(SEED_PLANS);
  const [friends, setFriends] = useState<Friend[]>(FRIENDS);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPrefs>(defaultNotificationPrefs);
  const [visibilityPrefs, setVisibilityPrefs] =
    useState<VisibilityPrefs>(DEFAULT_VISIBILITY_PREFS);
  const nextGroup = useRef(0);
  const nextPlan = useRef(0);

  // Keep the latest coords available to async actions without stale closures.
  const coordsRef = useRef<Coords | null>(null);

  const requestLocation = useCallback(async (): Promise<LocationResult> => {
    const result = await getUserLocation();
    if (result.coords) {
      coordsRef.current = result.coords;
      setCoords(result.coords);
    }
    // Sharing GPS is an explicit choice — let its city overwrite any typed one
    // so the label and the coordinates always agree.
    if (result.city) {
      setOnboarding((o) => ({ ...o, city: result.city! }));
    }
    return result;
  }, []);

  const resolveCity = useCallback(
    async (city: string, known?: Coords): Promise<boolean> => {
    const trimmed = city.trim();
    setOnboarding((o) => ({ ...o, city: trimmed }));
    // A picked autocomplete suggestion already carries coords — skip geocoding.
    const coords = known ?? (await geocodeCity(trimmed));
    if (coords) {
      coordsRef.current = coords;
      setCoords(coords);
      return true;
    }
    return false;
  },
  []
  );

  const refreshSpaces = useCallback(async () => {
    const c = coordsRef.current;
    // No location or no API key → keep the curated mock spaces.
    if (!c || !hasPlacesKey) {
      setSpaces(SPACES);
      setSpacesSource("mock");
      return;
    }
    setSpacesLoading(true);
    setSpacesError(null);
    try {
      const live = await fetchNearbySpaces(c);
      if (live.length > 0) {
        setSpaces(live);
        setSpacesSource("live");
      } else {
        setSpaces(SPACES);
        setSpacesSource("mock");
      }
    } catch (e) {
      setSpaces(SPACES);
      setSpacesSource("mock");
      setSpacesError(e instanceof Error ? e.message : "Couldn't load nearby spaces");
    } finally {
      setSpacesLoading(false);
    }
  }, []);

  const findSpace = useCallback(
    (id: string) =>
      spaces.find((s) => s.id === id) ??
      SPACES.find((s) => s.id === id) ??
      // Home section placeholder cards ("ph-events-3"), so they open normally.
      getPlaceholderSpace(id),
    [spaces]
  );

  const addMeetup = useCallback(
    (record: Omit<MeetupRecord, "id" | "endedAt">): MeetupRecord => {
      const endedAt = Date.now();
      const full: MeetupRecord = { ...record, id: `meetup-${endedAt}`, endedAt };
      setMeetups((m) => [full, ...m]);
      return full;
    },
    []
  );

  const value = useMemo<AppContextValue>(
    () => ({
      onboarding,
      setName: (name) => setOnboarding((o) => ({ ...o, name })),
      setUsername: (username) => setOnboarding((o) => ({ ...o, username })),
      toggleInterest: (id) =>
        setOnboarding((o) => ({
          ...o,
          interests: o.interests.includes(id)
            ? o.interests.filter((i) => i !== id)
            : [...o.interests, id],
        })),
      setInterests: (ids) => setOnboarding((o) => ({ ...o, interests: ids })),
      setPreference: (key, val) =>
        setOnboarding((o) => ({ ...o, preferences: { ...o.preferences, [key]: val } })),
      setCity: (city) => setOnboarding((o) => ({ ...o, city })),
      setPhoto: (uri) => setOnboarding((o) => ({ ...o, photoUri: uri })),

      coords,
      requestLocation,
      resolveCity,
      spaces,
      spacesSource,
      spacesLoading,
      spacesError,
      refreshSpaces,
      findSpace,

      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite: (id) =>
        setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id])),

      checkedIn,
      isCheckedIn: (id) => checkedIn.includes(id),
      toggleCheckIn: (id) =>
        setCheckedIn((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id])),

      hasSeenCheckinIntro,
      markCheckinIntroSeen: () => setHasSeenCheckinIntro(true),
      sparks,
      sendSpark: (spaceId, personId) =>
        setSparks((s) => {
          const list = s[spaceId] ?? [];
          return list.includes(personId) ? s : { ...s, [spaceId]: [...list, personId] };
        }),
      hasSparked: (personId) => Object.values(sparks).some((l) => l.includes(personId)),
      isMutual: (personId) =>
        Object.values(sparks).some((l) => l.includes(personId)) && isMutualSpark(personId),
      meetups,
      addMeetup,
      groups,
      friends,
      addFriends: (people) => setFriends((cur) => [...cur, ...people.filter((p) => !cur.some((f) => f.id === p.id))]),
      plans,
      createGroup: (details) => {
        const id = `group-${++nextGroup.current}`;
        const memberIds = [SELF, ...(details?.memberIds ?? []).filter((m) => m !== SELF)];
        const name = details?.name?.trim() || "New Group";
        const description = details?.description?.trim() || undefined;
        setGroups((current) => [...current, { id, name, memberIds, calendarId: id, description }]);
        return id;
      },
      renameGroup: (id, name) => {
        const trimmed = name.trim();
        if (trimmed) {
          setGroups((current) => current.map((group) => group.id === id ? { ...group, name: trimmed } : group));
        }
      },
      inviteToGroup: (id, friendId) =>
        setGroups((current) => current.map((group) =>
          group.id === id && !group.memberIds.includes(friendId)
            ? { ...group, memberIds: [...group.memberIds, friendId] }
            : group
        )),
      generatePlan: ({ mood }) => suggestSpaces(spaces, mood, onboarding.interests, onboarding.preferences, favorites),
      addPlanToCalendar: (input, place) => {
        const id = `plan-${++nextPlan.current}`;
        const plan = { ...input, ...planSchedule(input), id, placeId: place.id, place, notes: input.description ?? "" };
        setPlans((current) => [...current, plan]);
        return id;
      },
      inviteToPlan: (id, friendId) =>
        setPlans((current) => current.map((plan) =>
          plan.id === id && !plan.attendeeIds.includes(friendId)
            ? { ...plan, joining: "Group", attendeeIds: [...plan.attendeeIds, friendId] }
            : plan
        )),
      updatePlanNotes: (id, notes) =>
        setPlans((current) => current.map((plan) => plan.id === id ? { ...plan, notes } : plan)),

      notificationPrefs,
      setNotificationPref: (key, on) => setNotificationPrefs((p) => ({ ...p, [key]: on })),
      deleteAccount: () => {
        setOnboarding(defaultOnboarding);
        coordsRef.current = null;
        setCoords(null);
        setFavorites([]);
        setCheckedIn([]);
        setHasSeenCheckinIntro(false);
        setSparks({});
        setMeetups([]);
        setGroups(GROUPS);
        setPlans(SEED_PLANS);
        setFriends(FRIENDS);
        setNotificationPrefs(defaultNotificationPrefs);
        setVisibilityPrefs(DEFAULT_VISIBILITY_PREFS);
      },

      visibilityPrefs,
      setVisibilityPref: (reason, on) => setVisibilityPrefs((p) => ({ ...p, [reason]: on })),
    }),
    [
      onboarding,
      coords,
      spaces,
      spacesSource,
      spacesLoading,
      spacesError,
      favorites,
      checkedIn,
      hasSeenCheckinIntro,
      sparks,
      meetups,
      addMeetup,
      requestLocation,
      resolveCity,
      refreshSpaces,
      findSpace,
      groups,
      plans,
      notificationPrefs,
      visibilityPrefs,
      friends,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
