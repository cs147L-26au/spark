# CLAUDE.md — Spark

Guidance for any Claude agent working in this repo. **Read this before writing code.**

Spark is a CS147L mobile app that helps people find others with shared interests in
**third spaces** (cafes, libraries, parks). It runs in **Expo Go on a physical phone**.

This is a **team project with four owners**. The foundation (onboarding → discover →
space detail → check-in) is already built. The remaining work is split so that **each
agent owns exactly one role and touches nothing else.** The new flows are **not separate
apps** — they build on top of the existing primitives. Reuse what's here; do not
re-create state, theme tokens, or components that already exist.

---

## ⚠️ Read this first: who you are and what you may touch

There are four roles. **Find your role, do only that role, and stay inside its lane.**

| Role | Owns | Lives in | Scope lock |
|------|------|----------|------------|
| **Foundation** (done) | Onboarding, Discover, Home, Favorites, Space detail, basic check-in | `(onboarding)/`, `(tabs)/`, `space/[id].tsx` | Already built — don't rebuild it. |
| **Agent M — Moderate flow** | Groups, Calendars & Plan generation | `src/app/groups/`, `src/data/friends.ts`, `src/data/plans.ts` | Build **only** Track B. Do **not** build the check-in/spark/meetup flow. |
| **Agent C — Complex flow** | Check-in verification → Spark → Meetup | `src/app/checkin/`, `src/data/people.ts` (extend) | Build **only** Track A. Do **not** build groups/planning. |
| **Agent P — Polish** | Visual/UX consistency across the whole app | Everywhere, read-only on logic | **Refine** existing screens. Do **not** build new flows or change flow behavior/logic. |

**Hard rule for every agent:** you may *add* a new screen, store slice, or data file in
your own lane. You may **not** rewrite another agent's screens, delete another agent's
store slice, or re-architect shared files. If your task seems to require touching another
lane, **stop and flag it** instead of doing it.

Shared files (`AppStore.tsx`, `theme/index.ts`, `(tabs)/_layout.tsx`) are **append-only**:
add your slice, never rewrite what's already there.

**Your teammate will also paste the flow screenshot.** Treat the **screenshot as the
visual source of truth** for exact screens, layout, copy, and order; treat **this file as
the integration spec** — how that flow plugs into the existing store, components, data,
and routing. If the screenshot shows a screen not listed here, build it in your lane
following these conventions. If the two ever conflict on *behavior*, follow this file and
flag the mismatch.

> The Moderate/Complex labels match the two flow screenshots: **Complex = check-in →
> spark → meetup** (most screens + verification + matching logic), **Moderate = groups +
> planning**. If your team assigned them the other way, swap which track you read — the
> lanes and rules are otherwise identical.

---

## How to run (all agents)

```bash
npm start          # expo start --go  (scan QR in Expo Go on the phone)
npm run typecheck  # tsc --noEmit — MUST pass before you hand off work
```

- Phone + Mac must be on the **same Wi‑Fi**. The LAN IP changes between sessions, so if
  the app won't connect, re-scan the QR.
- Most work is JS-only and **hot-reloads**. Changing `app.json`, adding a dependency, or
  adding a native config plugin requires a restart (and maybe a new dev build).

---

## Hard constraints (do not violate — all agents)

1. **Expo Go only.** Every dependency must work in Expo Go. Already proven:
   `react-native-svg`, `@react-native-community/slider`, `expo-location`,
   `react-native-webview`. **Do NOT add** `react-native-maps` or any library needing a
   custom native module — it breaks Expo Go. (That's why the map is **WebView + Leaflet**,
   see `src/components/PlacesMap.tsx`.)
2. **No backend.** State lives in an in-memory React Context (`src/state/AppStore.tsx`)
   and **resets on reload**. All "other users", "check-ins", and "people here" are
   **generated deterministically client-side** (see `src/data/people.ts`). New flows must
   do the same — seed from a stable hash so the demo is consistent, not random.
3. **TypeScript strict.** No `any` leaking into public APIs. `npm run typecheck` must pass.
4. **Never read or commit secrets.** The Google Places key is `.env` →
   `EXPO_PUBLIC_GOOGLE_PLACES_KEY`. `.env` is gitignored. Don't print, inline, or commit
   it. Use `src/services/places.ts`, which already reads it.
5. **Match the medium-fi.** Follow the Figma medium-fi prototype and the design tokens —
   never hardcode a hex/spacing value a token already covers.

---

## Architecture (all agents)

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
File-based. A new screen = a new file under `src/app/`. A new section = a new route group
`(name)/` or `name/` with its own `_layout.tsx`. Register a stack screen in the nearest
`_layout.tsx` for custom options. Navigate with `useRouter()` → `router.push("/path")` /
`router.back()`; params via `useLocalSearchParams()`.

### State — `src/state/AppStore.tsx`
One Context, consumed with `useApp()`. Current shape:
- `onboarding` `{ name, username, interests[], preferences{environment,activity,social}, city }`
  + setters `setName`, `setUsername`, `toggleInterest`, `setPreference`, `setCity`.
- Location + spaces: `coords`, `requestLocation()`, `spaces`, `spacesSource`(`mock`|`live`),
  `spacesLoading`, `spacesError`, `refreshSpaces()`, `findSpace(id)`.
- `favorites[]` + `isFavorite`/`toggleFavorite`.
- `checkedIn[]` + `isCheckedIn`/`toggleCheckIn`.

**Extend this store, don't fork it.** Add your slice as new `useState` + actions inside
`AppProvider`, expose on `AppContextValue`, and add to the `useMemo` deps. Keep the
async-safe `useRef` pattern (`coordsRef`) when an async action needs the freshest value.

### Theming — `src/theme/index.ts`
`colors`, `spacing`, `radius`, `font`, `shadow`. Use these tokens for everything. Brand:
`primary` royal `#2A4FD6`, `spark` yellow `#FFD62E` (reserve for human/delight moments),
`sky` `#7CC4F8`, `mint` `#C9F5A8`, `text` ink `#141414`. Spark sparkle gradient is
sky→mint (see `PlacesMap.tsx` / `logoAssets.ts`).

**Design system → [`DESIGN_SYSTEM.md`](DESIGN_SYSTEM.md).** It's the shared source
of truth for every token, component, and UI pattern. All four roles read it before
building UI, and **update it in the same change** whenever you add or change a token,
component, or pattern. Add a line to its Changelog. If a request would **contradict** a
documented pattern in a major way, ask the user before changing anything. Make
consistent changes directly.

Key rules (full detail in `DESIGN_SYSTEM.md`):
- **Popups:** the confirming CTA is always in the **lower right corner**. Use
  `PopupActions`, with Cancel or secondary on the left and the confirm last.
- **Toasts:** only via `Toast` + `toastStyle`. Pass `bottomOffset` on tab screens.
- **Text fields:** the placeholder is a short gray question. Rename in place with
  `EditableTitle`. Show blocked submits with a persistent `FieldError`, never a toast.
- **Names and headers:** 2 lines max with "...". The pencil goes right after the text.
- **Invites:** use the shared `InviteActions` footer. Page-level creates are
  `<Pill primary />`.
- **Tab bar:** only on the four main tab pages. It's hidden on every detail page.
- **Empty states:** text only, no graphics.
- **Forms:** calendar-style sections of `ListCard` rows, with no sticky footers. End with
  a full-width primary `Button` (the onboarding "Get started" style).
- **Cards:** "Today", "Tomorrow", or the full weekday, plus a `Space.price`. Pad scroll
  rows by `shadowSpace`.

### Components (reuse these)
`Button` (`variant`, `loading`, `disabled`), `TextField`, `Toast`, `ProgressBar`,
`OnboardingScaffold` (back + progress + title + footer button — use it for any stepped
flow), `Tag`, `SpaceCard`, `InterestCard`, `Logo`/`SparkMark`, `PlacesMap` (Leaflet map:
user = blue dot, places = spark pins), `PopupActions`, `EditableTitle`, `FieldError`,
`Toggle`, `FavoriteButton`, `ScreenHeader`, `ScreenBackground`. The full list is in
`DESIGN_SYSTEM.md`.

### Data & services
- `data/spaces.ts` — `Space` type + `SPACES` mock + `getSpace()`.
- `data/interests.ts` — 30 `Interest` `{id,label,icon}`.
- `data/people.ts` — `getPeopleHere(seed, count)` → deterministic `Person[]`. **The
  pattern for all mock "other users".**
- `services/location.ts` — `getUserLocation()`, `distanceLabel()`.
- `services/places.ts` — `fetchNearbySpaces()`, `buildPhotoUrl()`, `hasPlacesKey`.

---

## Conventions (all agents)

- **Reuse before you build.** If a token/component/store action exists, use it.
- **Extend, don't replace.** Add fields/actions to the existing store/data types.
- **Deterministic mock data.** Any "other person"/member/suggestion comes from a stable
  hash of a seed (see `people.ts`), so the demo is repeatable.
- **StyleSheet + tokens** co-located at the bottom of each screen; every value from `theme`.
- **SafeAreaView** with explicit `edges` on every top-level screen.
- **Typecheck green** (`npm run typecheck`) is the definition of "done" for a handoff.
- **Copy: concise, casual, friendly.** Keep every sentence and instruction short. Split
  long thoughts into two short sentences instead of chaining clauses with commas.
  Aim for one idea per sentence. Casual shorthand like "vs." or "collab" is fine. Avoid
  clipped UI abbreviations that read as jargon ("info", "prefs", "min", "hr", "mi"); write
  "information", "preferences", "minutes", "hours", "miles". Contractions are encouraged.
  Example: "Take a quick selfie. Only people you match with will see it."
- **No emojis in new UI** unless asked. Use the Figma icon set (`components/Icon.tsx`).

---

## What's already built (the foundation — your base layer)

Onboarding (welcome → intro carousel → name → 30 interests → 3 continuous preference
sliders → real GPS location → confirm → finding), **Discover** (Leaflet map: blue dot =
you, spark pins = places; live Google Places or mock), **Home**, **Favorites**, and
**Space detail** (`space/[id]`: hero photo, tags, description, **Check-in** button, and a
**"Who's here" bottom sheet** of deterministically-generated people). The new flows plug
into exactly these touch points.

---

# ============================================================
# AGENT C — Complex flow: Check-in verification → Spark → Meetup
# ============================================================

**This section is for the Complex-flow agent only.** If that's not you, skip it — do not
build these screens.

**You own:** `src/app/checkin/` (new route group) and extensions to `src/data/people.ts`.
**You do NOT touch:** the groups/planning flow, or the foundation screens (beyond the one
wiring change below).

**Builds on:** `space/[id].tsx` (the existing Check-in button) and `data/people.ts` (the
existing "other checked-in users"). Today "Check in" just toggles a flag and "Who's here"
lists people. You turn check-in into a verified flow and let two people **spark** (mutually
match) and plan a **meetup**.

**Wiring (your one allowed foundation edit):** on space-detail, change the Check-in button
from calling `toggleCheckIn` directly to `router.push("/checkin/intro?spaceId=...")`. Call
the existing `toggleCheckIn(spaceId)` at the *success* step, not before. Leave the rest of
`space/[id].tsx` alone.

**Screens** — the list below is the integration map; **the pasted screenshot is the visual
source of truth** for exact layout/copy. Each via `OnboardingScaffold` or a matching
stepped layout, built in order:
1. **First-time intro** — "It seems this is your first time checking in!" → *Yes, I want an
   intro* / *No, continue to check-in*. Gate on a new `hasSeenCheckinIntro` store flag.
2. **How check-ins work** — 3-step explainer (verify location · snap a selfie · view
   checked-in users), with "How is my location/picture used?" links → info modals.
3. **Verify location** — "Verifying you're here" over a **map** (reuse `PlacesMap`). Compare
   store `coords` to the space's `lat`/`lng` via `services/location.ts` haversine. Info
   modal "How we use your location". States: Continue / Retry verification.
4. **Verify picture** — selfie step. Use `expo-camera` **only if** it runs in Expo Go on
   this SDK; **otherwise stub** with an image placeholder ("picture successfully taken!").
   Info modal "How we use your picture". **Never add a native module that breaks Expo Go —
   confirm first, else stub.**
5. **Checked in!** — "You've successfully checked in!" → *View checked-in users*. Call the
   existing `toggleCheckIn(spaceId)` here.
6. **Other checked-in users** — list (reuse/extend `getPeopleHere`), show "N hidden users",
   "About hidden users & visibility settings" info modal, and a **Spark** action per person.
7. **Spark sent** — confirmation modal ("Spark sent to Alex").
8. **Mutual spark** — "You and X both sparked each other!" → *Meet up with X* / *Changed my
   mind*. Decide which sparks are mutual **deterministically** from the seed.
9. **Find them** — *Found them* / *Changed my mind*.
10. **Meetup ideas** — checklist of suggestions → *Done with meetup*.
11. **Meetup ended** — → *View as record* / *Back to checked-in users*.

**Store additions (append to `AppStore.tsx`):** `hasSeenCheckinIntro: boolean`;
`sparks: Record<spaceId, personId[]>` + `sendSpark(personId)`, `isMutual(personId)`
(deterministic); `meetups[]` records. Keep check-in state in the existing `checkedIn[]`.

**Data additions:** extend `Person` in `data/people.ts` with `hidden?`/`hiddenReason`, and
add a hash-based `isMutualSpark()` helper.

---

# ============================================================
# AGENT M — Moderate flow: Groups, Calendars & Plan generation
# ============================================================

**This section is for the Moderate-flow agent only.** If that's not you, skip it — do not
build these screens.

**You own:** `src/app/groups/` (new route group), `src/data/friends.ts`, `src/data/plans.ts`.
**You do NOT touch:** the check-in/spark/meetup flow, or the foundation screens (beyond
adding the side-nav entry below).

**Builds on:** onboarding `preferences` + `interests`, the `favorites`/`spaces` data, and
`services/places.ts`. Users form groups, keep calendars, and generate a plan (place + time)
from mood/time inputs — suggestions come from the **same Places/spaces layer** Discover
already uses.

**Side nav:** add a hamburger menu exposing: My Groups · My Profile · My Friends · Check In
· My Favorites · Discover · Notifications · Settings · Help & Feedback. Wire existing items
(Favorites, Discover, Check In) to their current routes; new items get new screens in your
lane.

**Screens** — the list below is the integration map; **the pasted screenshot is the visual
source of truth** for exact layout/copy. Built in order:
1. **My Groups** — list of groups ("My Solo Calendar", "Katherine + Rebecca", "CS 147
   Group") + *New Calendar* / *New Plan*.
2. **Calendar view** — month grid + day's plans (reuse `Tag` for attendees) + *New Plan* /
   *Invite to Calendar*.
3. **New Group** — name + calendar + invite friends (search modal).
4. **Let's make some plans!** (plan builder) — stepped like `OnboardingScaffold`: Date →
   Time of day (Morning/Afternoon/Night) → Mood (Work/Creative/Exercise/Meal/Party/Other)
   → Who's joining (Solo/Group) + invite → **Generate plan**. Toggles mirror the existing
   preference-chip pattern.
5. **Plan Details** — generated suggestions (2–3 places with pick state) → *Add to
   calendar*. **Suggestions MUST come from `spaces` / `fetchNearbySpaces`**, filtered by
   mood→type and the user's `interests`/`preferences`. Don't invent a second place source.
6. **Plan event detail** — title, date, place, who's joining, "My notes".

**Store additions (append to `AppStore.tsx`):** `groups: Group[]`
(`{id,name,memberIds[],calendarId}`), `friends: Friend[]` (mock, deterministic),
`plans: Plan[]` (`{id,groupId,date,timeOfDay,mood,joining,placeId,notes}`); actions
`createGroup`, `inviteToGroup`, `generatePlan(input)` (picks from `spaces`/Places filtered
by mood+interests), `addPlanToCalendar`, `updatePlanNotes`.

**Data additions:** `data/friends.ts` (deterministic, like `people.ts`), `data/plans.ts`
(types + seed), and a `MOOD → space type` map (Meal → cafe/restaurant, Creative → studio,
Exercise → park, …).

---

# ============================================================
# AGENT P — Polish
# ============================================================

**This section is for the Polish agent only.** You do **not** build either new flow and you
do **not** change flow logic or behavior.

**You own:** cross-app visual and UX consistency. **You may edit** styles, copy, spacing,
empty/loading/error states, and accessibility across any screen. **You may not** add new
flows, rename routes, change store actions' behavior, or alter what a flow does. If a fix
needs a logic/behavior change, **flag it to the owning agent** instead of making it.

**Checklist:**
- **Token adherence** — replace any stray hardcoded hex/spacing with `theme` tokens.
- **Consistency** — buttons, headers, back chevrons, card radii, and tag styles match
  across onboarding, discover, space detail, and the new flows.
- **States** — every list/async screen has sensible empty, loading, and error states
  (model them on `spacesLoading`/`spacesError` and the "Who's here" empty state).
- **Medium-fi fidelity** — screens match the Figma; brand `spark` yellow only on
  human/delight moments.
- **Accessibility** — hit slops ≥ 12, legible contrast, `accessibilityLabel` on icon-only
  controls, Dynamic-Type-friendly sizing.
- **Safe areas & keyboard** — `SafeAreaView` edges correct; inputs use
  `KeyboardAvoidingView` (see `OnboardingScaffold`).
- Keep `npm run typecheck` green.

---

## Coordination between agents

- **`DESIGN_SYSTEM.md` is shared and append/update-only.** Anyone may update it, but
  don't delete another role's entries. Log every change in its Changelog.

- **Lanes:** Agent C → `checkin/` + `people.ts`; Agent M → `groups/` + `friends.ts`/
  `plans.ts`; Agent P → styling across all; Foundation → existing screens. Don't cross lanes.
- **Shared files** (`AppStore.tsx`, `theme/index.ts`, `(tabs)/_layout.tsx`) are
  **append-only** — add your slice/entry, never rewrite someone else's.
- Shared new helpers go in `data/` or `services/`, not duplicated in screens.
- `npm run typecheck` green = done for a handoff.
- Keep the Expo Go + no-backend + deterministic-mock rules. If a flow seems to need a
  native module or a real server, **stop and flag it** rather than adding it.
