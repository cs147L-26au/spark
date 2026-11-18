import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { SPACES, type Space } from "../data/spaces";
import { getUserLocation, type Coords, type LocationResult } from "../services/location";
import { fetchNearbySpaces, hasPlacesKey } from "../services/places";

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

  // Keep the latest coords available to async actions without stale closures.
  const coordsRef = useRef<Coords | null>(null);

  const requestLocation = useCallback(async (): Promise<LocationResult> => {
    const result = await getUserLocation();
    if (result.coords) {
      coordsRef.current = result.coords;
      setCoords(result.coords);
    }
    if (result.city) {
      setOnboarding((o) => (o.city ? o : { ...o, city: result.city! }));
    }
    return result;
  }, []);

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
    (id: string) => spaces.find((s) => s.id === id) ?? SPACES.find((s) => s.id === id),
    [spaces]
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
      requestLocation,
      refreshSpaces,
      findSpace,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
