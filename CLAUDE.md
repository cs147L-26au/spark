# CLAUDE.md — Spark

Guidance for any Claude agent working in this repo. **Read this before writing code.**

Spark is a CS147L mobile app that helps people find others with shared interests in
**third spaces** (cafes, libraries, parks). It runs in **Expo Go on a physical phone**.

This is a **joint project**. One team has already built the foundation (onboarding →
discover → space detail → check-in). Other teams are adding the flows described in
**"The build plan"** below. Those new flows are **not separate apps** — they are
extensions that **build on top of the existing primitives**. Reuse what's here. Do
not re-create state, theme tokens, or components that already exist.

---

## How to run

```bash
npm start          # expo start --go  (scan QR in Expo Go on the phone)
npm run typecheck  # tsc --noEmit — MUST pass before you hand off work
```

- Phone + Mac must be on the **same Wi‑Fi**. The LAN IP changes between sessions, so
  if the app won't connect, re-scan the QR.
- Most work here is JS-only and **hot-reloads** — no server restart needed.
- Changing `app.json`, adding a dependency, or adding a native config plugin **does**
  require a restart (and may require a new dev build — see constraints).

---

## Hard constraints (do not violate)

1. **Expo Go only.** Every dependency must be bundled in / compatible with Expo Go.
   Already proven to work: `react-native-svg`, `@react-native-community/slider`,
   `expo-location`, `react-native-webview`. **Do NOT add** `react-native-maps` or any
   library needing a custom native module — it breaks Expo Go. (That's why the map is
   **WebView + Leaflet**, see `src/components/PlacesMap.tsx`.)
2. **No backend.** State lives in an in-memory React Context (`src/state/AppStore.tsx`)
   and **resets on reload**. All "other users", "check-ins", and "people here" are
   **generated deterministically client-side** (see `src/data/people.ts`). New flows
   must do the same — seed from a stable hash so the demo is consistent, not random.
3. **TypeScript strict.** No `any` leaking into public APIs. `npm run typecheck` must
   pass.
4. **Never read or commit secrets.** The Google Places key lives in `.env` as
   `EXPO_PUBLIC_GOOGLE_PLACES_KEY`. `.env` is gitignored. Don't print it, don't inline
   it, don't commit it. Use `src/services/places.ts` which already reads it.
5. **Match the medium-fi.** Screens should follow the Figma medium-fi prototype and use
   the design tokens — never hardcode hex/spacing that a token already covers.

---

## Architecture

```
src/
  app/                      # Expo Router — file-based routes
    _layout.tsx             # Root Stack + <AppProvider> + SafeAreaProvider
    index.tsx               # Welcome
    (onboarding)/           # intro → name → interests → preferences → location → confirm → finding
    (tabs)/                 # favorites · index(Home) · discover  (bottom tab bar)
    space/[id].tsx          # Space detail + check-in + "Who's here" sheet
  components/               # Reusable UI — reuse these, don't reinvent
  data/                     # Static + deterministically-generated mock data
  services/                # Side-effectful integrations (location, Google Places)
  state/AppStore.tsx        # The single app store (Context)
  theme/index.ts            # Design tokens — the ONLY source of color/spacing/type
```

### Routing (Expo Router)
- File-based. A new screen = a new file under `src/app/`. A new section = a new route
  group `(name)/` with its own `_layout.tsx`.
- Register a stack screen in the nearest `_layout.tsx` when you need custom options
  (e.g. `space/[id]` uses `animation: "slide_from_bottom"`).
- Navigate with `useRouter()` → `router.push("/path")` / `router.back()`.
  Dynamic params via `useLocalSearchParams()`.

### State — `src/state/AppStore.tsx`
One Context, consumed with `useApp()`. Current shape:
- `onboarding` `{ name, username, interests[], preferences{environment,activity,social}, city }`
  with setters `setName`, `setUsername`, `toggleInterest`, `setPreference`, `setCity`.
- Location + spaces: `coords`, `requestLocation()`, `spaces`, `spacesSource`(`mock`|`live`),
  `spacesLoading`, `spacesError`, `refreshSpaces()`, `findSpace(id)`.
- `favorites[]` + `isFavorite`/`toggleFavorite`.
- `checkedIn[]` + `isCheckedIn`/`toggleCheckIn`.

**Extend this store, don't fork it.** Add new slices (groups, plans, sparks, meetups)
as new `useState` + actions inside `AppProvider`, expose them on `AppContextValue`, and
add them to the `useMemo` deps. Keep the async-safe `useRef` pattern (`coordsRef`) when
an async action needs the freshest value.

### Theming — `src/theme/index.ts`
`colors`, `spacing`, `radius`, `font`, `shadow`. **Use these tokens for everything.**
Key brand colors: `primary` royal `#2A4FD6`, `spark` yellow `#FFD62E` (reserve for
human/delight moments), `sky` `#7CC4F8`, `mint` `#C9F5A8`, `text` ink `#141414`. The
spark sparkle gradient is sky→mint (see `PlacesMap.tsx` / `logoAssets.ts`).

### Components (reuse these)
- `Button` — `variant="primary"|"secondary"`, `loading`, `disabled`.
- `TextField`, `Toast`, `ProgressBar`.
- `OnboardingScaffold` — back button + progress + title/subtitle + footer primary
  button. **Use it for any new step-based flow** (verification steps, plan builder).
- `Tag` (toned pills), `SpaceCard`, `InterestCard`.
- `Logo` / `SparkMark` (from `src/components/logoAssets.ts`) — the brand mark; use
  `SparkMark` for the celebratory/spark moments.
- `PlacesMap` — Leaflet-in-WebView map. User = blue dot, places = spark pins. Reuse it
  anywhere a map is needed (location verification, group plans).

### Data & services
- `src/data/spaces.ts` — `Space` type + `SPACES` mock + `getSpace()`.
- `src/data/interests.ts` — 30 `Interest` `{id,label,icon}`.
- `src/data/people.ts` — `getPeopleHere(seed, count)` → deterministic `Person[]`.
  **This is the pattern for all new mock "other users".**
- `src/services/location.ts` — `getUserLocation()` (permission + GPS + reverse-geocode),
  `distanceLabel()`.
- `src/services/places.ts` — `fetchNearbySpaces()`, `buildPhotoUrl()`, `hasPlacesKey`.

---

## Conventions

- **Reuse before you build.** If a token/component/store action exists, use it.
- **Extend, don't replace.** Add fields/actions to the existing store and data types
  rather than creating parallel ones. Keep types in `src/data/*` and `src/state`.
- **Deterministic mock data.** Any "other person", group member, or suggestion must be
  generated from a stable hash of a seed (see `people.ts`) so the demo is repeatable.
- **StyleSheet + tokens.** Co-locate a `StyleSheet.create` at the bottom of each screen;
  pull every value from `theme`.
- **SafeAreaView** with explicit `edges` on every top-level screen.
- **Typecheck before handing off.** `npm run typecheck` must be clean.
- **Coordinate to avoid collisions.** Each new flow lives in its **own route group** and
  its **own data/store slice**. Shared files to touch carefully: `AppStore.tsx`,
  `theme/index.ts`, `(tabs)/_layout.tsx` — add, don't rewrite.

---

## What's already built (the foundation — your base layer)

- **Onboarding:** welcome → intro carousel → name/username → interests (30 options) →
  preferences (3 continuous sliders) → location (real GPS permission) → confirm →
  finding/loading.
- **Discover tab:** interactive map (blue dot = you, spark pins = places) + searchable
  list. Live Google Places results when a key + location are available, else curated
  mock spaces.
- **Home tab:** "Spaces for you".
- **Favorites tab.**
- **Space detail** (`space/[id]`): hero photo, tags, description, **check-in** button,
  and a **"Who's here" bottom sheet** listing deterministically-generated people.

The new flows plug into exactly these touch points.

---

# The build plan

Two tracks, owned by other teams. **Neither is a standalone app** — each one picks up
from a touch point that already exists and extends the store, data, and components above.
Within a track, build screens in listed order. Do not start a track by rewriting the
foundation.

## Track A — Check-in verification → Spark → Meetup

**Builds on:** `space/[id].tsx` (the existing Check-in button) and `data/people.ts`
(the existing "other checked-in users"). Today "Check in" just toggles a flag and
"Who's here" lists people. This track turns check-in into a real verified flow and lets
two people **spark** (mutually match) and plan a **meetup**.

**New route group:** `src/app/checkin/` with its own `_layout.tsx` (stack,
`slide_from_bottom` or default). Entry point: replace the current `toggleCheckIn` on the
space-detail Check-in button with `router.push("/checkin/intro?spaceId=...")` (keep
`toggleCheckIn` as the final commit at the end of the flow).

Screens (from the mockups), each using `OnboardingScaffold` or a matching stepped layout:
1. **First-time intro** — "It seems this is your first time checking in!" → *Yes, I want
   an intro* / *No, continue to check-in*. Gate on a new `hasSeenCheckinIntro` store flag.
2. **How check-ins work** — 3-step explainer (verify location · snap a selfie · view
   checked-in users), with "How is my location/picture used?" links opening info modals.
3. **Verify location** — "Verifying you're here" over a **map** (reuse `PlacesMap`).
   Compare `coords` (from the store) to the space's `lat`/`lng` via
   `services/location.ts` `distanceLabel`/haversine. Info modal: "How we use your location".
   States: Continue / Retry verification.
4. **Verify picture** — selfie step. In Expo Go use `expo-camera` **only if** it runs in
   Go on the target SDK; otherwise stub with an image placeholder ("picture successfully
   taken!") and a mock. Info modal: "How we use your picture". **Do not add a native
   module that breaks Expo Go** — confirm first, else stub.
5. **Checked in!** — success ("You've successfully checked in!") → *View checked-in users*.
   This is where you call the existing `toggleCheckIn(spaceId)`.
6. **Other checked-in users** — list (reuse/extend `getPeopleHere`), show "N hidden
   users", "About hidden users & visibility settings" info modal, and a **Spark** action
   per person.
7. **Spark sent** — confirmation modal ("Spark sent to Alex").
8. **Mutual spark** — "You and X both sparked each other!" → *Meet up with X* /
   *Changed my mind*. (Deterministically decide which sparks are mutual from the seed.)
9. **Find them** — *Found them* / *Changed my mind*.
10. **Meetup ideas** — checklist of suggestions → *Done with meetup*.
11. **Meetup ended** — → *View as record* / *Back to checked-in users*.

**Store additions (in `AppStore.tsx`):**
- `hasSeenCheckinIntro: boolean`
- `sparks: Record<spaceId, personId[]>` (who you sparked) + `sentSpark(personId)`,
  `isMutual(personId)` (deterministic), `meetups[]` records.
- Keep check-in state in the existing `checkedIn[]`.

**Data additions:** extend `data/people.ts` `Person` with `hidden?: boolean` and a
`hiddenReason`, and add a `mutualSpark` determination helper (hash-based).

## Track B — Groups, Calendars & Plan generation

**Builds on:** the onboarding `preferences` + `interests`, the `favorites`/`spaces`
data, and `services/places.ts`. Lets users form groups, keep calendars, and generate a
plan (a place + time) from mood/time inputs — suggestions come from the **same Places /
spaces layer** the Discover map already uses.

**New route group:** `src/app/groups/` with its own `_layout.tsx`. Add a **side nav
menu** (hamburger) exposing: My Groups · My Profile · My Friends · Check In · My
Favorites · Discover · Notifications · Settings · Help & Feedback. Wire the existing tabs
(Favorites, Discover, Check In) to their current routes; new items get new screens.

Screens (from the mockups):
1. **My Groups** — list of groups (e.g. "My Solo Calendar", "Katherine + Rebecca", "CS
   147 Group") + *New Calendar* / *New Plan*.
2. **Calendar view** (e.g. "My Solo Calendar") — month grid + day's plans (reuse `Tag`
   for attendees) + *New Plan* / *Invite to Calendar*.
3. **New Group** — name + calendar + invite friends (search modal).
4. **Let's make some plans!** (plan builder) — use `OnboardingScaffold`-style stepping:
   Date → Time of day (Morning/Afternoon/Night) → Mood (Work/Creative/Exercise/Meal/
   Party/Other) → Who's joining (Solo/Group) + invite → **Generate plan**. The
   Morning/Afternoon/Night and mood toggles mirror the existing preference-chip pattern.
5. **Plan Details** — generated suggestions (2–3 places with pick state) → *Add to
   calendar*. **Suggestions must come from `spaces` / `fetchNearbySpaces`**, filtered by
   mood→type and the user's `interests`/`preferences`. Don't invent a second place source.
6. **Plan event detail** — title, date, place, who's joining, "My notes".

**Store additions (in `AppStore.tsx`):**
- `groups: Group[]` (`{id,name,memberIds[],calendarId}`), `friends: Friend[]` (mock,
  deterministic), `plans: Plan[]` (`{id,groupId,date,timeOfDay,mood,joining,placeId,notes}`).
- Actions: `createGroup`, `inviteToGroup`, `generatePlan(input)` →
  picks places from `spaces`/Places filtered by mood+interests, `addPlanToCalendar`,
  `updatePlanNotes`.

**Data additions:** `src/data/friends.ts` (deterministic, like `people.ts`),
`src/data/plans.ts` (types + any seed), a `MOOD → space type` mapping so "Meal" →
cafe/restaurant, "Creative" → studio, "Exercise" → park, etc.

---

## Coordination between teams

- **Shared files** = `AppStore.tsx`, `theme/index.ts`, `(tabs)/_layout.tsx`. Treat them
  as append-only: add your slice/screen, don't rewrite someone else's. If two tracks
  need the same new helper, put it in `data/` or `services/`, not duplicated in screens.
- Each track owns its **own route group** (`checkin/`, `groups/`) and **own data files**.
- `npm run typecheck` green is the definition of "done" for a handoff.
- Keep the Expo Go + no-backend + deterministic-mock rules above. If a flow seems to
  need a native module or a real server, **stop and flag it** rather than adding it.
