# Spark Design System

**This is the source of truth for how Spark looks, reads, and behaves.**
Every teammate and every agent keeps it up to date.

- **Before you build UI**, check here for an existing token, component, or pattern.
- **When you add or change one**, update this file in the same change. Also update the
  code (`src/theme/index.ts`, `src/components/`).
- Code wins on exact values. If this file and `theme/index.ts` disagree, fix this file.
- Visual target: the Figma medium-fi file (`vDw0b71KfeVOPgWOuvCtEh`).

---

## 1. Tokens (`src/theme/index.ts`)

Never hardcode a hex, spacing, or radius value that a token covers.

### Color — `colors`

| Token | Value | Use |
|---|---|---|
| `primary` | `#2A4FD6` royal | Primary buttons, links, active states |
| `primaryDark` | `#2342B8` | Text on tinted blue backgrounds |
| `primaryTint` | `#EAEFFC` | Selected/highlight backgrounds, soft buttons |
| `primaryTintBorder` | `#C7D4F7` | Border for tinted surfaces |
| `spark` | `#FFD62E` yellow | **Only** for human or delight moments |
| `sky` | `#7CC4F8` | Brand accent, sparkle gradient start |
| `mint` | `#C9F5A8` | Brand accent, sparkle gradient end |
| `bg` | `#FFFFFF` | Screen base, under `ScreenBackground` |
| `surface` | `#F4F5F8` | Neutral fills, image placeholders |
| `card` | `#FFFFFF` | Cards, popups, tab bar |
| `border` | ink 12% | Card and input borders |
| `text` | `#141414` ink | Body text and all page titles |
| `textSecondary` | ink 68% | Meta lines, captions |
| `textMuted` | ink 45% | **Placeholders**, hints, faint labels |
| `textOnPrimary` | `#FFFFFF` | Text on filled primary |
| `success` / `successTint` | `#16A34A` / `#E7F6EC` | Success states |
| `warning` | `#B4690E` | Warnings |
| `tagBlue*` / `tagYellow*` / `tagGreen*` | — | `Tag` tones |
| `overlay` | ink 60% | Popup backdrops |

Other color groups:

| Group | Values | Use |
|---|---|---|
| `iconColors` | default `#141414`, active `#063ED4`, activeSubtle `#95B1FF` | Icons, heart states |
| `dangerColors` | text `#D92D20`, tint `#FEF3F2` | Destructive actions, `FieldError`, badge dot |
| `toggleColors` | offTrack `#F1F1F1`, offThumb `#B8B8B8`, onTrack `#FFFFFF`, on `#063ED4` | `Toggle` |
| `checkinColors` | see theme file | Check-in flow only (`checkin/`) |

**Screen background:** a radial gradient from white to `#BDE5FC` to `#7ACBF9` to
`#95B1FF`. Every screen renders `<ScreenBackground />` as its first, lowest child.

### Spacing — `spacing`
`xs 4` · `sm 8` · `md 12` · `lg 16` · `xl 24` · `xxl 32`

Screen side gutter is `spacing.xl`.

### Radius — `radius`
`sm 8` · `md 12` · `lg 16` · `xl 20` · `pill 999`

Cards use `lg`. Popups use `xl`. Pills and chips use `pill`. Full-size buttons use `md`.

### Type — `font`

| Token | Size / weight | Use |
|---|---|---|
| `h1` | 26 / 700 | Page titles |
| `h2` | 20 / 700 | Section titles |
| `title` | 17 / 600 | Card titles, subtitles |
| `body` | 15 / 400 | Body copy, inputs |
| `label` | 14 / 600 | Labels, group names |
| `caption` | 13 / 400 | **Secondary font size**: meta, compact buttons |
| `small` | 12 / 400 | Faint labels |

### Elevation — `shadow`, `shadowSpace`
- `shadow.card`: offset 4, blur 12, 6% opacity. Use it for cards.
- `shadowSpace` (top 8, bottom 20): padding a scroll row needs so card shadows aren't
  clipped. Pad a horizontal `FlatList`/`ScrollView`'s `contentContainerStyle` by it.

### Toast — `toastStyle`
17 px vertical padding, 16 px horizontal, `radius.lg` corners, ink background.

---

## 2. Components (`src/components/`)

Reuse these. Don't rebuild them in a screen.

| Component | What it is |
|---|---|
| `Button` | Full-width CTA. `variant` primary/secondary, `loading`, `disabled`. Height 52. |
| `TextField` | Labeled input. Gray question placeholder. |
| `EditableTitle` | Header or name that is renamed **in place**. Shows 2 lines + "..."; tap it or its pencil to type. Blocks empty saves with `FieldError`. |
| `FieldError` | Red-tinted inline error under a field. Stays until fixed. |
| `PopupActions` | Bottom button row of every popup. Right-aligned. |
| `Toast` | The only toast. Pass `bottomOffset={useTabBarSpace()}` on tab screens. |
| `Toggle` | Animated on/off switch (Figma toggle 1033:400). |
| `FavoriteButton` | Heart save toggle: instant swap, 1.12× spring, light blue while pressed. |
| `Icon` | Figma icon set (see list below). `color`, `filled` for active states. |
| `SpaceCard` | Place/event card: hero, name + heart, meta line, distance, optional blue highlight. |
| `Tag` | Colored tag chip (blue/yellow/green). |
| `InterestCard` | Onboarding interest tile. |
| `ListRow` / `ListCard` | Settings-style rows inside a card (profile, settings). |
| `ScreenHeader` | Back chevron + title for pushed screens. |
| `ScreenBackground` | The radial gradient background. |
| `OnboardingScaffold` | Back + progress + title + footer button. Use for any stepped flow. |
| `ProgressBar` | Step progress. |
| `PreferenceSlider` | Continuous preference slider. |
| `Logo` / `SparkMark` | Wordmark, and mascot stars (`variant`: teal, yellow, purple, sparkles, music, energetic, confused, match). |
| `PlacesMap` | Leaflet map in a WebView. Blue dot = you, spark pins = places. |
| Tab bar (`tabBarLayout.ts`, `TabBarVisibility.tsx`) | Floating bar. Use `useTabBarSpace()` for bottom padding and `useTabBarScroll()` on the main list. |

Groups-only building blocks live in `src/app/(tabs)/groups/_layout.tsx`:

- **`Pill`**: compact rounded action. `primary` gives a filled blue pill for page-level
  creates. `selected` is a toggle state. `trailingIcon` takes an icon such as "plus".
- **`Panel`**: popup shell.
- **`InviteActions`**: shared invite footer.
- **`InviteDialog`**: friend search popup.
- **`GroupsTitle`**, **`GroupImage`**, **`GroupMembers`**, **`EditButton`**: page title,
  group photo, member avatars, and pencil button.

**Icons:** basketball, bell, calendar, check, chevron-down/left/right/up, close, coffee,
cooking, dance, friends, heart (+ hover/pressed), help, hiking, home, image, info,
map-pin, menu, plus, profile, reading, search, settings, sparkle, toggle-on/off,
user-circle. Add new ones from Figma as `assets/icons/*.svg`, then regenerate
`iconXml.ts`.

---

## 3. Patterns

### Popups (all modals, sheets, and dialogs)
- **The confirming CTA always sits in the lower right corner.** Wrap the buttons in
  `PopupActions`.
- Order buttons from least to most important. The confirm goes last, on the right.
  Example: `Cancel` then `Save changes`. Another: `Remove photo` then `Choose photo`.
- The confirm button is filled primary (`<Pill primary />` or `Button`). Cancel and other
  secondary actions are outline.
- Destructive confirms say what they do, like "Yes, decline" or "Yes, remove".
- Explanatory text goes **above** the buttons.
- Tapping the backdrop dismisses the popup. Its backdrop is `colors.overlay`, fading in
  place without sliding.
- Native `Alert.alert` confirms (decline invite, delete account) follow the platform's
  own button layout. List `Cancel` first and the destructive action second.

### Buttons and hierarchy
- One filled primary action per area. Page-level creates such as "New Group" are
  `<Pill primary trailingIcon="plus" />`.
- When an add/plus icon is inside a button with text, the text goes on the left and the
  icon on the right. Examples: "New Group +", "Add friends +".
- Invite buttons are secondary-weight. See Invites.

### Invites
Every pending invite card, for a group or a plan, ends with `InviteActions`:
- A light-blue strip holding two equal-width buttons, about 36 px tall, in caption-size
  text.
- **Decline invite** is an outline button on the left.
- **Accept invite** is a soft blue (`primaryTint`) button on the right.
- Group invite copy reads "{Inviter first name} has invited you to {Group}!", followed
  by the member count and avatars.
- Accepting shows a toast, "Successfully joined {Group}!".
- Declining a group invite asks first: "Decline this invite?" / "The other group members
  won't see that you declined." / Cancel · Yes, decline.
- The My Groups tab icon shows a red dot (`dangerColors.text`) while any invite is
  pending.

### Text fields
- The placeholder is a **short, actionable question** in `colors.textMuted`. Examples:
  "Where to next?", "What's your group called?", "Who do you want to invite?", "What's
  your name?", "Which city are you in?". Never write "Enter your…".
- Rename names and headers **in place** with `EditableTitle`. Don't open a separate popup
  to edit one line of text.
- A blocked submit, such as empty text and then keyboard "Done", shows a `FieldError`
  under the field. It's persistent and never a toast.
- Inputs in scroll views use `KeyboardAvoidingView` (see `OnboardingScaffold`).

### Names and headers
- Any user-editable name or title stops at 2 lines with "..." (`numberOfLines={2}`,
  `ellipsizeMode="tail"`).
- The pencil `EditButton` sits right after the text, in the same row.
- All page titles are black (`colors.text`). Don't put a mascot next to a title.

### Empty states
- Plain text, no graphics. Say what's missing, then what to do next, in two short
  sentences.
- Example: "No plans yet. Make a new plan to get started!"
- An image placeholder is a gray (`colors.surface`) tile. It shows a plus when the user
  can upload, and the `image` icon when they can't.

### Lists
- Long lists scroll. Don't paginate them. My Groups is an example.
- Horizontal card rows pad by `shadowSpace`.

### Cards
- Use `radius.lg`, a `colors.border` hairline, and `shadow.card`.
- **Meta line:** type, then day/time or hours, then price, joined with " · ". Never render
  a value that might be `undefined`.
- **Days:** "Today", "Tomorrow", or the full weekday ("Tuesday"). Use `dayLabel(offset)`
  from `data/homeSections.ts`. Never write "Tue".
- **Prices** use `Space.price`: "Free", or "$" to "$$$".

### Toasts
- Use `Toast` only. It sits above the floating tab bar.
- Toasts are for quick confirmations, like "Saved to your favorites!" or "Successfully
  joined …". They're never for errors that need a fix.

### Tab bar
- The bar floats as a white card: 64 px high, `radius 24`, 16 px from the screen edges,
  and above the system nav bar (safe-area insets).
- A light dark gradient rises from the bottom of the screen behind it.
- It slides away when the user scrolls down and comes back on scroll up. The slide is
  about 417 ms with ease-in-out.
- The active tab shows a filled primary icon and label. Each tab is one icon + label
  block.

### Motion
- Favorite heart: the icon swaps instantly. It springs to 1.12× over 90 ms, then settles.
- Toggles animate smoothly between states.
- Onboarding mascots float 10 px up and down on a loop.

### Copy
- Concise, casual, and friendly. Use one idea per sentence and short sentences.
- "vs." and "collab" are fine. Spell out info, prefs, min, hr, and mi.
- Use contractions.
- No emojis in UI unless asked.
- Example: "Take a quick selfie. Only people you match with will see it."

### Accessibility
- Hit slop is at least 12.
- Icon-only controls get an `accessibilityLabel`.
- Errors use `accessibilityRole="alert"`.
- Every top-level screen is a `SafeAreaView` with explicit `edges`.

---

## Changelog
Add a line when you change the system: date, who, and what.

- 2026-12-01: Created the file. Added the popup CTA rule (lower right, `PopupActions`),
  invite pattern, text field and `EditableTitle`/`FieldError`, text-only empty states,
  `shadowSpace`, day and price labels, and the tab bar spec.
