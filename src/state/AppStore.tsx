import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
import { FRIENDS, FRIEND_DIRECTORY, INCOMING_FRIEND_REQUESTS, SELF, type Friend } from "../data/friends";
import { GROUPS, SEED_PLANS, SOLO_CALENDAR, planSchedule, suggestSpaces, type Group, type Plan, type PlanInput } from "../data/plans";
import { getPlaceholderSpace } from "../data/homeSections";
import {
  DEVICE_ID,
  isLiveId,
  joinSpace,
  type LiveMeetup,
  type LiveMeetupStage,
  type LiveUser,
} from "../services/live";
import { hasSupabase } from "../services/supabase";
import * as auth from "../services/auth";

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
  /**
   * True once you've sparked them AND they spark back. Demo people decide
   * deterministically. Live people (other phones) must really spark you.
   */
  isMutual: (personId: string) => boolean;
  meetups: MeetupRecord[];
  addMeetup: (record: Omit<MeetupRecord, "id" | "endedAt">) => MeetupRecord;
  groups: Group[];
  friends: Friend[];
  incomingFriendRequests: Friend[];
  sentFriendRequests: Friend[];
  sendFriendRequest: (id: string) => void;
  acceptFriendRequest: (id: string) => void;
  rejectFriendRequest: (id: string) => void;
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

  // Live check-ins (Supabase Realtime): real people checked in on other phones.
  liveEnabled: boolean;
  /** Other phones checked in at this space. Empty unless you're checked in too. */
  liveUsersAt: (spaceId: string) => LiveUser[];
  /** Your side and the live person's side of a meetup. Both null for demo people. */
  liveMeetupWith: (
    spaceId: string,
    personId: string
  ) => { mine: LiveMeetup | null; theirs: LiveMeetup | null };
  /** Shares your meetup stage with a live person. No-op for demo people. */
  setLiveMeetupStage: (spaceId: string, personId: string, stage: LiveMeetupStage) => void;
  /** Shares the meetup ideas you've checked off with your live meetup partner. */
  setLiveMeetupIdeas: (spaceId: string, ideas: string[]) => void;

  // Accounts (Supabase Auth + `profiles` table). Off when Supabase isn't configured.
  accountsEnabled: boolean;
  /** Logged-in Supabase user id, or null. */
  userId: string | null;
  /** Creates the account. Onboarding answers are saved at the end of onboarding. */
  signUp: (email: string, password: string) => Promise<{ error?: string; needsConfirm?: boolean }>;
  /** Logs in and loads the saved profile. `hasProfile` false → send them through onboarding. */
  logIn: (email: string, password: string) => Promise<{ error?: string; hasProfile?: boolean }>;
  /** Saves the onboarding answers to the account. Later edits auto-save. */
  saveProfile: () => Promise<void>;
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

type FriendState = { friends: Friend[]; incoming: Friend[]; sent: Friend[] };
const DEMO_FRIENDS: FriendState = { friends: FRIENDS, incoming: INCOMING_FRIEND_REQUESTS, sent: [] };
const EMPTY_FRIENDS: FriendState = { friends: [], incoming: [], sent: [] };
const DEMO_FAVORITES = ["library-xyz"];
const EMPTY_FAVORITES: string[] = [];
const ACCOUNT_GROUPS = [SOLO_CALENDAR];
const EMPTY_PLANS: Plan[] = [];

function useAccountState<T>(userId: string | null, demoDefault: T, accountDefault: T) {
  const [values, setValues] = useState<Record<string, T>>({});
  const key = userId ?? "demo";
  const initialValue = userId ? accountDefault : demoDefault;
  const update = useCallback((change: (current: T) => T) => {
    setValues((current) => ({ ...current, [key]: change(current[key] ?? initialValue) }));
  }, [key, initialValue]);
  return [values[key] ?? initialValue, update] as const;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [onboarding, setOnboarding] = useState<OnboardingData>(defaultOnboarding);
  const [coords, setCoords] = useState<Coords | null>(null);
  const [spaces, setSpaces] = useState<Space[]>(SPACES);
  const [spacesSource, setSpacesSource] = useState<SpacesSource>("mock");
  const [spacesLoading, setSpacesLoading] = useState(false);
  const [spacesError, setSpacesError] = useState<string | null>(null);
  const [favorites, setFavorites] = useAccountState(userId, DEMO_FAVORITES, EMPTY_FAVORITES);
  const favoriteSpaces = useRef(new Map<string, Space>());
  const [checkedIn, setCheckedIn] = useState<string[]>([]);
  const [hasSeenCheckinIntro, setHasSeenCheckinIntro] = useState(false);
  const [sparks, setSparks] = useState<Record<string, string[]>>({});
  const [meetups, setMeetups] = useState<MeetupRecord[]>([]);
  const [groups, setGroups] = useAccountState(userId, GROUPS, ACCOUNT_GROUPS);
  const [plans, setPlans] = useAccountState(userId, SEED_PLANS, EMPTY_PLANS);
  const [friendState, setFriendState] = useAccountState(userId, DEMO_FRIENDS, EMPTY_FRIENDS);
  const [notificationPrefs, setNotificationPrefs] =
    useState<NotificationPrefs>(defaultNotificationPrefs);
  const [visibilityPrefs, setVisibilityPrefs] =
    useState<VisibilityPrefs>(DEFAULT_VISIBILITY_PREFS);
  const [liveUsers, setLiveUsers] = useState<Record<string, LiveUser[]>>({});
  // Your current meetup per space, shared over presence with the other phone.
  const [liveMeetups, setLiveMeetups] = useState<Record<string, LiveMeetup | null>>({});
  const userIdRef = useRef<string | null>(null);
  // True once this account has a saved profile, so later edits auto-save.
  const [profileSaved, setProfileSaved] = useState(false);
  const onboardingRef = useRef<OnboardingData>(defaultOnboarding);
  onboardingRef.current = onboarding;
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
      favoriteSpaces.current.get(id) ??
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

  // Live check-ins: hold a presence channel open for every space you're checked
  // in to, sharing your name + interests. Leaving a space closes its channel.
  const liveChannels = useRef<Record<string, NonNullable<ReturnType<typeof joinSpace>>>>({});
  const liveJoinedAt = useRef<Record<string, number>>({});
  useEffect(() => {
    if (!hasSupabase) return;
    const me = (spaceId: string): LiveUser => ({
      id: DEVICE_ID,
      name: onboarding.name.trim() || "Spark user",
      interests: onboarding.interests,
      checkedInAt: liveJoinedAt.current[spaceId] ?? Date.now(),
      sparked: (sparks[spaceId] ?? []).filter(isLiveId),
      meetup: liveMeetups[spaceId] ?? null,
    });
    for (const spaceId of checkedIn) {
      const open = liveChannels.current[spaceId];
      if (open) {
        void open.channel.track(me(spaceId)); // name/interests may have changed
        continue;
      }
      liveJoinedAt.current[spaceId] = Date.now();
      const joined = joinSpace(spaceId, me(spaceId), (users) =>
        setLiveUsers((cur) => ({ ...cur, [spaceId]: users }))
      );
      if (joined) liveChannels.current[spaceId] = joined;
    }
    for (const spaceId of Object.keys(liveChannels.current)) {
      if (checkedIn.includes(spaceId)) continue;
      liveChannels.current[spaceId].leave();
      delete liveChannels.current[spaceId];
      delete liveJoinedAt.current[spaceId];
      setLiveUsers((cur) => {
        const { [spaceId]: _gone, ...rest } = cur;
        return rest;
      });
      setLiveMeetups((cur) => {
        if (!(spaceId in cur)) return cur;
        const { [spaceId]: _gone, ...rest } = cur;
        return rest;
      });
    }
  }, [checkedIn, onboarding.name, onboarding.interests, sparks, liveMeetups]);

  // Close every channel if the provider unmounts.
  useEffect(
    () => () => {
      for (const c of Object.values(liveChannels.current)) c.leave();
      liveChannels.current = {};
    },
    []
  );

  const toProfile = (o: OnboardingData): auth.Profile => ({
    name: o.name.trim(),
    username: o.username,
    interests: o.interests,
    preferences: o.preferences,
    city: o.city,
  });

  const signUp = useCallback(async (email: string, password: string) => {
    const res = await auth.signUp(email, password);
    if (res.userId) {
      userIdRef.current = res.userId;
      setUserId(res.userId);
      setProfileSaved(false);
    }
    return { error: res.error, needsConfirm: res.needsConfirm };
  }, []);

  const logIn = useCallback(async (email: string, password: string) => {
    const res = await auth.logIn(email, password);
    if (!res.userId) return { error: res.error };
    userIdRef.current = res.userId;
    setUserId(res.userId);
    try {
      const profile = await auth.loadProfile(res.userId);
      if (!profile) {
        setProfileSaved(false);
        return { hasProfile: false };
      }
      setOnboarding((o) => ({ ...o, ...profile, photoUri: o.photoUri }));
      setProfileSaved(true);
      // Geocode their saved city so Home suggests spaces near it.
      if (profile.city) await resolveCity(profile.city);
      return { hasProfile: true };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Couldn't load your profile." };
    }
  }, [resolveCity]);

  const saveProfile = useCallback(async () => {
    const id = userIdRef.current;
    if (!id) return;
    await auth.saveProfile(id, toProfile(onboardingRef.current));
    setProfileSaved(true);
  }, []);

  // After the first save, keep the account in sync with profile edits (debounced).
  useEffect(() => {
    if (!userId || !profileSaved) return;
    const t = setTimeout(() => {
      auth.saveProfile(userId, toProfile(onboarding)).catch(() => {
        // Best effort: the in-app profile is still correct, and the next edit retries.
      });
    }, 800);
    return () => clearTimeout(t);
  }, [userId, profileSaved, onboarding]);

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
      toggleFavorite: (id) => {
        const space = findSpace(id);
        if (space) favoriteSpaces.current.set(id, space);
        setFavorites((f) => (f.includes(id) ? f.filter((x) => x !== id) : [...f, id]));
      },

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
      isMutual: (personId) => {
        if (!Object.values(sparks).some((l) => l.includes(personId))) return false;
        if (!isLiveId(personId)) return isMutualSpark(personId);
        return Object.values(liveUsers).some((users) =>
          users.some((u) => u.id === personId && u.sparked.includes(DEVICE_ID))
        );
      },
      meetups,
      addMeetup,
      groups,
      friends: friendState.friends,
      incomingFriendRequests: friendState.incoming,
      sentFriendRequests: friendState.sent,
      sendFriendRequest: (id) => {
        const person = FRIEND_DIRECTORY.find((entry) => entry.id === id);
        if (!person) return;
        setFriendState((current) => {
          const alreadyConnected = [current.friends, current.incoming, current.sent]
            .some((people) => people.some((entry) => entry.id === id));
          return alreadyConnected ? current : { ...current, sent: [...current.sent, person] };
        });
      },
      acceptFriendRequest: (id) => setFriendState((current) => {
        const person = current.incoming.find((entry) => entry.id === id);
        if (!person) return current;
        return {
          ...current,
          friends: [...current.friends, person],
          incoming: current.incoming.filter((entry) => entry.id !== id),
        };
      }),
      rejectFriendRequest: (id) => setFriendState((current) => ({
        ...current,
        incoming: current.incoming.filter((entry) => entry.id !== id),
      })),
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
        const id = userIdRef.current;
        if (id) void auth.deleteProfile(id).finally(() => auth.logOut());
        userIdRef.current = null;
        setUserId(null);
        setProfileSaved(false);
        setOnboarding(defaultOnboarding);
        coordsRef.current = null;
        setCoords(null);
        setFavorites(() => EMPTY_FAVORITES);
        favoriteSpaces.current.clear();
        setCheckedIn([]);
        setHasSeenCheckinIntro(false);
        setSparks({});
        setLiveMeetups({});
        setMeetups([]);
        setGroups(() => userId ? ACCOUNT_GROUPS : GROUPS);
        setPlans(() => userId ? EMPTY_PLANS : SEED_PLANS);
        setFriendState(() => userId ? EMPTY_FRIENDS : DEMO_FRIENDS);
        setNotificationPrefs(defaultNotificationPrefs);
        setVisibilityPrefs(DEFAULT_VISIBILITY_PREFS);
      },

      visibilityPrefs,
      setVisibilityPref: (reason, on) => setVisibilityPrefs((p) => ({ ...p, [reason]: on })),

      liveEnabled: hasSupabase,
      liveUsersAt: (spaceId) => liveUsers[spaceId] ?? [],
      liveMeetupWith: (spaceId, personId) => {
        if (!isLiveId(personId)) return { mine: null, theirs: null };
        const mine = liveMeetups[spaceId];
        const them = (liveUsers[spaceId] ?? []).find((u) => u.id === personId);
        return {
          mine: mine && mine.with === personId ? mine : null,
          theirs: them?.meetup && them.meetup.with === DEVICE_ID ? them.meetup : null,
        };
      },
      setLiveMeetupStage: (spaceId, personId, stage) => {
        if (!isLiveId(personId)) return;
        setLiveMeetups((cur) => {
          const prev = cur[spaceId];
          const ideas = prev && prev.with === personId ? prev.ideas : [];
          return { ...cur, [spaceId]: { with: personId, stage, ideas } };
        });
      },
      setLiveMeetupIdeas: (spaceId, ideas) =>
        setLiveMeetups((cur) => {
          const prev = cur[spaceId];
          return prev ? { ...cur, [spaceId]: { ...prev, ideas } } : cur;
        }),

      accountsEnabled: hasSupabase,
      userId,
      signUp,
      logIn,
      saveProfile,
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
      friendState,
      setFavorites,
      setGroups,
      setPlans,
      setFriendState,
      liveUsers,
      liveMeetups,
      userId,
      signUp,
      logIn,
      saveProfile,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
