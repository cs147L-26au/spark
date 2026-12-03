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
| `dangerColors` | text `#D92D20`, tint `#FEF3F2`, border `#F4A9A1` (pastel red) | Destructive actions, `FieldError`, badge dot, error outline on fields |
| `toggleColors` | offTrack `#F1F1F1`, offThumb `#B8B8B8`, onTrack `#FFFFFF`, on `#063ED4` | `Toggle` |
| `checkinColors` | see theme file | Check-in flow only (`checkin/`) |
| `eventColors` | red `#FAD0CB`, orange `#FDD9B8`, yellow `#FDECC2`, green `#BFE6C8`, blue `#C9D6FF`, purple `#E7CDFB`: one pastel per hue, **in rainbow order** | Plan color picked in the builder. It **fills** the plan's card in the calendar, with ink text. Pastels only, reused from tag tokens and space hero colors. **Never** use primary, accent (spark/sky/mint), or disabled colors for events. All pass contrast with black text. Stored as the key in `Plan.color`. |

**Screen background:** a radial gradient from white to `#BDE5FC` to `#7ACBF9` to
`#95B1FF`. Every screen renders `<ScreenBackground />` as its first, lowest child.

### Spacing — `spacing`
`xs 4` · `sm 8` · `md 12` · `lg 16` · `xl 24` · `xxl 32`

Screen side gutter is `spacing.xl`.

### Radius — `radius`
`sm 8` · `md 12` · `lg 16` · `xl 20` · `pill 999`

Cards use `lg`. Popups use `xl`. Chips use `pill`. Full-size and compact buttons use `md`.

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
| `Button` | Primary and secondary actions, with optional `trailingIcon`, `loading`, and `disabled`. Minimum height 52. `size="compact"` has a 36 px minimum and caption-size text for actions like "See more". |
| `TextField` | Labeled input. Gray question placeholder. |
| `EditableTitle` | Header or name that is renamed **in place**. Shows 2 lines + "..."; tap it or its pencil to type. Blocks empty saves with `FieldError`. |
| `FieldError` | Red-tinted inline error under a field. Stays until fixed. |
| `BottomSheet` | Slide-up sheet: the backdrop fades in place and the sheet slides up. It has a handle, a title + X row, a scrolling body, and a pinned `footer` for actions with confirm on the right. Same look as space detail's "Who's here". |
| `Chip` | Selectable secondary pill, the Home filter chip style. Outline when off, filled primary when on. Use it for multi-select options. |
| `SpaceFilterSheet` | Filters for space lists, built on `BottomSheet` + `Chip`. The logic lives in `data/spaceFilters.ts`. |
| `PopupActions` | Bottom button row of every popup. Right-aligned. |
| `PlaceSearchField` | **The** location input. A plan-name-style field with the onboarding dropdown under it: matching places (name + type · distance), divider lines, `radius.md`. Use it everywhere a location is set or edited. |
| `ClockTimePicker` | Time picker. Type the hour and minutes in boxes, or tap a circular clock face (hours, then minutes in 5s), with an AM/PM switch. No helper text. Never a vertical scroll wheel. |
| `Toast` | The only toast. Pass `bottomOffset={useTabBarSpace()}` on tab screens. |
| `Toggle` | Animated on/off switch (Figma toggle 1033:400). |
| `FavoriteButton` | Heart save toggle: instant swap, 1.12× spring, light blue while pressed. |
| `Icon` | Figma icon set (see list below). `color`, `filled` for active states. |
| `SpaceCard` | Place/event card. A 168 px photo with a rating pill, then name + heart, meta line, and optional blue highlight. Text wraps. |
| `Tag` | Colored tag chip (blue/yellow/green). |
| `InterestCard` | Onboarding interest tile. |
| `ListRow` / `ListCard` | Settings-style rows inside a card (profile, settings, plan builder). Pass `style` to `ListCard` for a white card on the gradient. Pass `chevron={false}` to hide the right caret on a tappable row. Pass `leading` for a custom left element, like a friend's photo. |
| `CitySearchField` | **The** city/location text input, with the onboarding dropdown (nearest first). |
| `ScreenHeader` | Back chevron + title for pushed screens. An optional `right` action, e.g. the filter button. |
| `ScreenBackground` | The radial gradient background. |
| `OnboardingScaffold` | Back + progress + title + footer button. Use for any stepped flow. |
| `ProgressBar` | Step progress. |
| `PreferenceSlider` | Continuous preference slider. |
| `Logo` / `SparkMark` | Wordmark, and mascot stars (`variant`: teal, yellow, purple, sparkles, music, energetic, confused, match). |
| `PlacesMap` | Leaflet map in a WebView. Blue dot = you (22 px, gently pulsing), spark pins = places. Optional `people` draws placeholder Spark users as 44 px floating teal/purple/yellow mascots (`mapSparkImages.ts`). `onSelectPerson` fires when one is tapped. |
| Tab bar (`tabBarLayout.ts`, `TabBarVisibility.tsx`) | Floating bar. Use `useTabBarSpace()` for bottom padding and `useTabBarScroll()` on the main list. |

Groups-only building blocks live in `src/app/(tabs)/groups/_layout.tsx`:

- **`Panel`**: popup shell. Pass `title` so the header and the close X share one row.
- **`InviteActions`**: shared invite footer.
- **`InviteDialog`**: friend search popup.
- **`GroupsTitle`**, **`GroupImage`**, **`GroupMembers`**, **`EditButton`**: page title,
  group photo, member avatars, and pencil button.
- **`GroupCard`**: a My Groups list row, separate from `SpaceCard`. Photo on the left,
  text on the right. Background from `groupCardColor(id)`.

**Icons:** basketball, bell, calendar, check, chevron-down/left/right/up, close, coffee,
clock, cooking, dance, friends, globe, heart (+ hover/pressed), help, hiking, home,
filter, image, info, map-pin, menu, plus, profile, reading, repeat, search, settings, sparkle,
toggle-on/off, user-circle.

clock, globe, and repeat aren't from Figma yet. They were drawn to match the set:
24 px, 1.75 stroke, round caps and joins, ink. Add new ones from Figma as `assets/icons/*.svg`, then regenerate
`iconXml.ts`.

---

## 3. Patterns

### Popups (all modals, sheets, and dialogs)
- **The close X sits in the same row as the popup header**, on the right. Never put it
  in a row of its own above the header. With `Panel`, pass `title`. A search field can
  take the header's place in that row.
- **The confirming CTA always sits in the lower right corner.** Wrap the buttons in
  `PopupActions`.
- For popups with a Done button, Done applies the changes. The top-right X and
  backdrop dismiss the popup and discard pending changes.
- Use the top-right X as the sole visible dismiss control when a popup has one.
- Order buttons from least to most important. The confirm goes last, on the right.
  Example: `Remove photo` then `Choose photo`.
- The confirm button uses the primary `Button` variant. Secondary actions are outline.
- Destructive confirms say what they do, like "Yes, decline" or "Yes, remove".
- Explanatory text goes **above** the buttons.
- Tapping the backdrop dismisses the popup. Its backdrop is `colors.overlay`, fading in
  place without sliding.
- **Delete and decline confirms use `ConfirmPanel`**, never a native `Alert.alert`. It
  matches the "Remove this plan?" popup: title + X on one row, one short line of text,
  and a compact primary confirm ("Yes, remove", "Yes, decline", "Yes, delete") in the
  lower right. The X and backdrop cancel. Used for removing a plan, declining a plan
  invite, declining a group invite (`DeclineInvitePanel`), and deleting the account.

### Buttons and hierarchy
- **Primary `Button`:** the onboarding "Get started" style. 52 px tall, filled royal,
  `radius.md`, 16 px / 700 white text. **Secondary `Button`:** a white fill with a
  1.5 px `border` outline and ink text.
- Button labels use sentence case, preserving capitalization for proper names and acronyms.
- Use at most one filled primary action per area. In My Groups, "New group" and
  "Create group" use compact white secondary buttons.
- When an add/plus icon is inside a button with text, the text goes on the left and the
  icon on the right. Examples: "New group +", "Add friends +".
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
- Declining a group invite asks first with `ConfirmPanel`: "Decline this invite?" / "The
  other group members won't see that you declined." / Yes, decline. Declining a plan
  invite asks "Decline this plan?" / "It'll come off your calendar." / Yes, decline.
- The My Groups tab icon shows a red dot (`dangerColors.text`) while any invite is
  pending.

### Text fields
- The placeholder is a **short, actionable question** in `colors.textMuted`. Examples:
  "Where to next?", "What's your group called?", "Who do you want to invite?", "What's
  your name?", "Which city are you in?". Never write "Enter your…".
- **Default-name exception:** when a field has a sensible default, its placeholder
  shows that default and saving it empty uses the default. Example: the new group name
  placeholder is "{First name}'s new group" ("Jane's new group" when there's no name).
- Rename names and headers **in place** with `EditableTitle`. Don't open a separate popup
  to edit one line of text.
- A blocked submit, such as empty text and then keyboard "Done", shows a `FieldError`
  under the field. It's persistent and never a toast.
- Inputs in scroll views use `KeyboardAvoidingView` (see `OnboardingScaffold`).

### Names and headers
- Any user-editable name or title stops at 2 lines with "..." (`numberOfLines={2}`,
  `ellipsizeMode="tail"`).
- Use the pencil `EditButton` for renaming. It sits right after the name, in the same row.
- All page titles are black (`colors.text`). Don't put a mascot next to a title.

### Empty states
- Plain text, no graphics. Say what's missing, then what to do next, in two short
  sentences.
- Example: "No plans yet. Make a new plan to get started!"
- An image placeholder is a gray (`colors.surface`) tile. It shows a plus when the user
  can upload, and the `image` icon when they can't.

### Forms (calendar-style, e.g. "Let's make some plans!")
- Follow Google Calendar and Outlook.
- **Self-explanatory inputs get no header.** The plan name ("What's the plan
  called?") and location ("Where's the plan?") have no section header.
- **Other sections** take a `font.label` header phrased as a question: "When's the
  plan?", "What are you in the mood for?".
- **Order:**
  1. **Name:** a white bordered field (`radius.lg`, `font.title`).
  2. **When's the plan?** A `ListCard` where every row has an icon and none has a
     right caret.
     - Date (calendar).
     - Time (clock). One row holds the start and end pills: "10:00 AM to 11:00 AM".
     - Time zone (globe).
     - Repeat (repeat arrows).
  3. **What are you in the mood for?** A two-column **multi-select** grid with
     light-blue icon badges. Selected cards get a blue border and a checkmark.
     The labels use verb phrases:
     Getting work done, Creating art, Working out, Grabbing a bite, Partying,
     Something else (`MOOD_LABELS`). "Something else" asks what you want to do.
  4. **Location:** "Where's the plan?" opens a popup with `PlaceSearchField` and a
     horizontal "Picked for you" row of `SpaceCard`s ranked by the selected moods.
     Tapping a card or a search result selects the location and closes the popup.
  5. **Event color:** a plain row of swatches with no border and no subtext.
  6. **Notes** (optional). Use "Notes" on the builder and plan details.
  7. **Add to other calendars** (optional): one white action row per calendar,
     with a service badge, its name, and a plus. Selected rows use a blue tint
     and a checkmark.
     Tapping one opens an "Add to {calendar}?" popup. Done records the choice in
     the plan. Calendar syncing is a prototype.
- **No "Who's joining?"** Everyone in the group joins the plan, and the solo calendar is
  always just you.
- **Pickers:** a tappable row opens a list popup (`OptionsPanel`). Tapping a choice
  picks it and closes the popup. The selected choice is tinted blue with a check.
- **Times:** tapping a time button opens a popup with `ClockTimePicker` and a
  Save button in the lower right.
  - The end must be after the start. Otherwise a `FieldError` shows and Save is
    disabled.
  - Moving the start past the end pushes the end to an hour later.
- **Required:** everything except Notes and Add to other calendars. When and
  Event color always have defaults.
  - On a save attempt, each incomplete field gets a pastel red outline
    (`dangerColors.border`) and a `FieldError` under it that says how to fix it:
    "Give your plan a name.", "Pick where you're meeting.", "Pick at least one thing
    you're in the mood for."
  - A summary sits above Save: "Fill in the fields marked in red to save."
  - Each error clears as soon as its field is filled.
- **No sticky footers.** The form ends with one full-width primary `Button` ("Save").
- The Edit plan button beside the plan page's title opens the same form with the
  plan's values filled in. "Save changes" updates the plan and returns to its page.
- **Plan page** (`groups/event/[id]`): the title is "{plan name} at {location}" (2 lines
  max). Date and time rows sit right under it as plain icon rows, not in a card.
  Location uses a photo-first card when a space is selected.
- Notes are editable in place (placeholder "Anything to remember?").
- The bottom row is "Remove plan" (secondary, danger tint) on the left and "Save"
  (primary) on the right. Save stores the notes and returns to the group calendar.
- **Primary button** means the `Button` component's `primary` variant: the onboarding
  "Get started" style. It's 52 px tall, filled royal, `radius.md`, with 16 px / 700
  white text.

### Locations
- Every place a user sets or edits a location uses `PlaceSearchField`, the same
  dropdown search as onboarding's city field. That includes the plan builder and the
  location picker when editing an existing plan.
- **Every location (city) text input uses `CitySearchField`**: a `TextField` with the
  onboarding dropdown of matching places, nearest to the user first (pass `near={coords}`).
  Never use a plain `TextField` for a location. Onboarding and Edit profile both use it.
  Picking a suggestion keeps its coordinates, so saving moves nearby spaces there.

### Create flows (e.g. New group)
- New group asks for a name and who to invite. Plans and the calendar come
  later, on the group's own page.
- Sections use a `font.label` heading, then white bordered fields (`radius.lg`).
- "New group" opens the popup directly from My Groups. Enter a name and choose
  friends there, then tap "Create group" to open its calendar.

### Solo calendar
- The solo calendar never involves other people. There's no Who's joining card on its
  plans and no Add friends button.
- Its seed plans are solo only. Plans with friends live on group calendars.

### Calendars (group detail)
- The month grid follows the phone's real date: it opens on today's month with today
  selected (`DEMO_DATE` is today). Today's number is bold `primary`.
- Each day with an event gets a filled circle in that day's first event color
  (`eventColors`). Plans without a color use blue. The selected day keeps the spark shape.
- Every calendar is seeded with 5 extra events on different days of the current month,
  picked by a stable hash of the group id, with colors from `eventColors`.

- **Calendar card:** white (`colors.card`) with black (`colors.text`) dates and weekday
  letters. Only the month name and the arrows are `primary` blue.

### Filters (space lists)
- Every Home "See more" page (`explore/[section]`) has a filter button in the top
  right of the header. It uses the `filter` icon (three lines with ticks at different
  spots, like sliders), never `menu`, which reads as a hamburger. It turns blue with a
  dot when any filter is on.
- It opens `SpaceFilterSheet`, a `BottomSheet` titled "Filters". The groups are:
  - **Distance:** a slider from 0.5 to 10 miles. 10 means "Any distance".
  - **Type of space:** the types in the list, like Cafe, Park, or Museum.
  - **Atmosphere:** Relaxed, Balanced, Energetic, Indoors, Outdoors.
  - **Rating:** 4.5+, 4.0+, 3.5+. These are minimums, so picking several keeps the
    lowest.
  - **Hours** (single-select): Any, Open now, Custom. Custom adds Morning, Afternoon,
    Evening, and Late night chips.
  - **Accessibility:** free wifi, wheelchair accessible, accessible restroom, ASL-friendly staff,
    hearing loop, captions on screens, sensory-friendly hours.
- Everything except distance and hours is a multi-select `Chip`.
- **Logic:** choices are OR'd within a group and AND'd across groups. Accessibility is
  AND'd, so a space must have every feature picked.
- **Footer:** `Clear` (secondary, left) and `Show {n} results` (primary, right). The
  count updates live.
- If nothing matches, the list says "No spaces match your filters. Try turning a few
  off." with a Clear filters button.
- Filter attributes come from a stable hash of each space's id (`getSpaceAttributes`),
  so real and placeholder spaces both filter consistently.

### Profile
- **More** links: My Friends, Settings, Help & Feedback. My Groups is a tab, so it's not
  listed here.
- **My Friends:** a search bar sits above the whole list (Discover search style,
  placeholder "Who are you looking for?"). It matches names and usernames. Under it, a
  compact secondary "Add from contacts +" button.
- Each friend row leads with their photo (32 px circle, initial on their color if no
  photo), then their name, then the chevron.
- **Add from contacts** opens a `BottomSheet` of the phone's contacts (expo-contacts)
  with its own search. Tap rows to select them (plus turns to check). The footer is Cancel
  · "Add {n} friends". Denied or unavailable access shows one plain line of text.

### Lists
- Long lists scroll. Don't paginate them. My Groups is an example.
- Horizontal card rows pad by `shadowSpace`.

### Cards
- Use `radius.lg`, a `colors.border` hairline, and `shadow.card`.
- **Proportions:** the photo is 168 px tall. The text block sizes to its content, with
  17 px padding on every side.
- **Wrapping:** meta and highlight text wrap, never truncate. The name wraps to 2 lines
  max (Names and headers rule).
- **Type:** the name is `font.title` (700). Everything else is `font.caption`; the
  highlight is caption 600 in `primary`.
- **Meta line:** type, then day/time or hours, then price, then distance, joined with " · ". Never render
  a value that might be `undefined`.
- **Days:** "Today", "Tomorrow", or the full weekday ("Tuesday"). Use `dayLabel(offset)`
  from `data/homeSections.ts`. Never write "Tue".
- **Prices** use `Space.price`: "Free", or "$" to "$$$".
- **Rating label:** every `SpaceCard` shows a small white pill in the hero's top-left
  corner, "★ 4.6" (`font.caption`, 600). Real places use `Space.rating`, and mock spaces
  use `getSpaceAttributes(space).rating`.

### Toasts
- Use `Toast` only. It sits above the floating tab bar.
- Toasts are for quick confirmations, like "Saved to your favorites!" or "Successfully
  joined …". They're never for errors that need a fix.

### Tab bar
- **Tabs:** Home, My Groups, Discover, Profile. Favorites is a route but not a tab.
- **Where it shows:** only on those four main pages. Any deeper page hides it, whether
  it's pushed inside a tab (a group's calendar, the plan builder, plan details) or
  opened on top (space detail, explore lists, profile sub-pages, check-in).
  - `(tabs)/_layout.tsx` checks `useSegments()`.
  - Detail screens pad their bottom by the safe-area inset plus `spacing.xl`, not
    `useTabBarSpace()`.
- **Look:**
  - A white floating card, about 69 px high: 10 px top padding, 44 px items, 15 px
    bottom padding.
  - `radius 24`, 16 px from the screen edges, and above the system nav bar
    (safe-area insets).
  - No extra side inset inside the card.
  - A light dark gradient rises from the bottom of the screen behind it.
- **Motion:** it slides away when the user scrolls down and comes back on scroll up. The
  slide is about 417 ms with ease-in-out. Use `useTabBarScroll()` only on the four main
  pages.
- **Active tab:** a filled primary icon and label. Each tab is one icon + label block.
- **Badge:** an 8 px red dot (`dangerColors.text`, white ring) at the icon's top right.
  It shows while there's something waiting, like a pending group invite on My Groups.

### Headers and navigation
- **Main tab pages:** the Spark logo is centered at the top. Home greets the user with
  "Hi there, {name}" (placeholder "Jane").
- **Detail pages:** a back chevron with the parent page's name (`ScreenHeader`, or
  `GroupsHeader` with `back`).
  - No hamburger menu and no profile icon. Those links live in the Profile "More"
    section.
- Page titles are `font.h1` in black. No mascot sits next to a title.

### Check-in flow
- Buttons on every check-in step use `CheckinButton`, which renders the shared `Button`.
  Primary and secondary look exactly like the rest of the app. No pill-shaped or
  check-in-only button styles.
- **Other checked-in users:** the footer CTA reads "Spark this user!", or
  "Spark {name}!" once someone is selected. The "{n} hidden users" row uses secondary
  text (`font.caption`, `textSecondary`), not a bold title.

### Space detail
- Footer: "Get directions" is a secondary `Button` and "Check in" is the primary
  `Button`. Check-in is the page's main action.

### Home
- Explore sections, each with a short title:
  - "Picked for you"
  - "Happening nearby"
  - "On the rise"
- Each section shows a horizontal row of 6 `SpaceCard`s, padded by `shadowSpace`.
- A compact secondary `Button` (`size="compact"`) sits under each row: "See more {section}". It opens
  `explore/[section]`, a scrolling list of all 30 cards, with filters.
- Below the sections: "All nearby spaces" with filter chips, then a horizontal row of
  `SpaceCard`s like the sections above.

### Discover
- Title "Discover" with the subtext "See what other Spark users are up to.", then the
  search bar. The map fills the rest of the page; there's no list of place cards.
- The map shows 10 placeholder Spark users nearby (`getNearbySparks`), scattered about a
  kilometer around you by a stable hash. They cycle the spark teal, purple, and yellow
  mascots at 44 px (2x the blue dot), with the standard spark float.
- **Tapping a spark** opens a `Panel` titled "Someone's nearby!". It never shows a name:
  "Someone interested in {1 to 2 of your interests} is at {nearest space}! Move closer
  to {space} to see more." A compact primary "View space" sits in the lower right
  (`describeNearbySpark`).
- Your blue location dot gently pulses (scale and halo, 2.4 s loop) to show you're
  active in that area.

### My Groups
- **Order:** groups you create go to the top of Your groups, newest first, then joined
  invites, then the starting groups.
- Match Home's centered wordmark, ink page title, and section spacing. Place the
  compact white "New group" button beside the title.
- **Pending invites** come first, as a horizontal row of 280 px `InviteCard`s padded by
  `shadowSpace` (like Home's sections). A compact secondary "See all pending invites"
  button sits under the row and opens `groups/invites`, a vertical list of every
  invite. Both use `DeclineInvitePanel` and the "Successfully joined" toast.
- Keep groups in a vertical list of `GroupCard`s.
- **Group card:** a row. The photo is a 96 px wide square on the left, stretched to the
  text block's height. Name, caption-size member count, and avatars sit on the right.
  With no photo, the whole photo slot is a gray tap target with a centered plus that
  adds one (no image placeholder icon). With a photo, a change-photo button sits on
  its bottom-left corner.
- **Group card color:** each card is filled with one `eventColors` pastel, picked by a
  stable hash of the group id (`groupCardColor`), so colors vary but stay the same
  between reloads.

### Brand graphics
- `SparkMark` draws the mascots at 1.15× inside their box, to trim the PNGs' empty
  edges.
- The welcome-screen logo is 1.2× size.
- Mascots are for onboarding and delight moments only.
  - Not on page titles.
  - Not in empty states.
  - Not as image placeholders.
- App icon, adaptive icon, and splash come from `assets/` (`app.json`). Never point
  anything at the deprecated assets folder.

### Motion
- Favorite heart: the icon swaps instantly. It springs to 1.12× over 90 ms, then settles.
- Toggles animate smoothly between states.
- **Every spark graphic floats.** All Spark mascots (`SparkMark`, and so `SparkHero`)
  gently hover up and down on a loop: 1.4 s up, 1.4 s down, sine easing. The lift is
  8% of the mascot's size, capped at 10 px. This is built into `SparkMark`, so screens
  don't add their own float (pass `float={false}` only if a parent already animates it).
  It's off when the phone's Reduce Motion is on. On the Discover map, the spark mascots
  use the same float in CSS, staggered so they don't bob in sync. The wordmark `Logo`
  doesn't float.
- Check-in lists and cards fade and lift in with an `AnimatedIn` cascade. Check-in
  buttons and tappable cards spring on press (`Bounceable`).

### Check-in look
- Cards are white with no outline, `radius.lg`, and `shadow.card`. That covers person
  cards, the "How check-ins work" steps, meetup ideas, meetup records, and the
  meetup-ended card. No pastel fills.
- A selected person card is tinted (`checkinColors.tint`) with a 2 px primary outline.
  The highlighted meetup record gets the same outline.
- People you've sparked get a `SparkSticker` (`checkin/People.tsx`): a 36 px yellow
  mascot tilted 14°, stuck on the card's top-right corner. It springs in, floats like
  every `SparkMark`, and is hidden from screen readers. Sending a spark counts as a
  delight moment for the mascot rule.
- A checked meetup idea turns yellow (`eventColors.yellow`), with a round check. That's
  the only colored fill in check-in.
- Check-in titles use `primaryDark` with -0.5 letter spacing, like Groups titles.
- `CheckinButton` renders the shared `Button` (see "Check-in flow").

### Copy
- Concise, casual, and friendly. Use one idea per sentence and short sentences.
- "vs." and "collab" are fine. Spell out info, prefs, min, hr, and mi.
- Use contractions.
- **No fluff subtext.** Don't add subtitles, helper lines, or notes under headers,
  groups, or fields (e.g. "Pick one", "Shows spaces with every feature you pick")
  unless the user asks for one. Labels, values, and errors are fine.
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

- 2026-12-03, Claude (Agent C). New `LiveStatus` (`components/checkin/LiveStatus.tsx`): a
  centered tint pill with a sparkle for live updates from the other phone during a meetup
  ("Alex found you! Say hi."). `highlight` switches it to `checkinColors.accent`. Copy
  comes from `liveStatusLine` in `useLiveMeetup.ts`.
- 2026-12-03: Check-in. New `ConfirmModal` (in `components/checkin/InfoModal.tsx`): the
  check-in sheet with Cancel on the left and the confirm in the lower right. New
  `CheckOutButton`: "I'm done here, check me out" (secondary), confirms, checks out,
  and returns to the tabs. It's on "Other checked-in users" and "Meetup ended".

- 2026-12-02: Check-in. `Confetti` takes `shape="star"` and `from={{x, y}}` (thrown up
  from a point across the whole screen, then falling). The default burst is unchanged.
  New `CheerMascot` + `StarBurst` (`components/checkin/CheerBurst.tsx`) for small wins:
  an energetic spark pops onto a frame's corner with a success haptic, and the stars are
  thrown from it over the full page. Used when location is verified and when the selfie
  is taken.

- 2026-12-02: Asset filenames must not contain spaces (use hyphens). iOS re-encodes
  asset URLs with spaces, so the dev server 404s (`.%2Fassets` ENOENT) and the image
  is blank. Renamed the `spark-*.png` mascots.

- 2026-12-02: Accounts. New `AuthForm` (email + password on `OnboardingScaffold`, no
  progress bar, `FieldError` for failed submits, "Log in" / "Create an account" switch
  link). `TextField` now passes through `secureTextEntry`, `textContentType`, and
  `autoComplete`.

- 2026-12-02: Polish. `SparkMark` float now moves an inner transform-only view inside a
  fixed-size box. Paged lists that show sparks (onboarding intro) mount every slide and
  don't clip off-screen ones, so floating sparks always draw.
- 2026-12-02: Every spark mascot floats (built into `SparkMark`; replaces the onboarding
  and check-in-only floats). Discover map sparks are 44 px, float, and open a
  "Someone's nearby!" popup when tapped.
- 2026-12-02: `CheckinButton` now renders the shared `Button`. The hidden users row uses
  secondary text, and the Spark CTA reads "Spark this user!".
- 2026-12-02: Discover is a full-page map with new subtext, 10 placeholder Spark users,
  and a pulsing location dot. New groups go to the top of Your groups.
- 2026-12-02: Added `CitySearchField` (every location input uses the onboarding dropdown)
  and `ListRow leading`. Profile More drops My Groups. My Friends gets a search bar,
  photo-first rows, and Add from contacts.
- 2026-12-02, Claude (Agent C). Check-in flow now matches the Groups look: white
  shadowed cards instead of outlines, `AnimatedIn` cascades, springy `CheckinButton`s and
  cards, `primaryDark` titles, and a `SparkSticker` on sparked people. Checked meetup
  ideas turn yellow. See "Check-in look".
- 2026-12-02: Added `ConfirmPanel`, the one delete/decline confirm (matches "Remove this
  plan?"). It replaces the native alerts for declining invites and deleting the account,
  and plan invite declines now confirm too.
- 2026-12-02: Calendar card is white with black dates and a blue month and arrows. The plan
  page title is "{name} at {location}" with plain date and time rows. Notes are editable.
  The bottom buttons are Remove plan, then Save.
- 2026-12-02: My Groups pending invites are a horizontal row with "See all pending
  invites" (`InviteCard`, `groups/invites`). Empty group photos are a centered plus.
  Group calendars use the real date, color-coded event days, and 5 seeded events each.
- 2026-12-02: Space detail: Check in is primary and Get directions is secondary.
- 2026-12-02: `SpaceCard` photo is 168 px (0.7x), with even 17 px text padding and
  wrapping text. Added `GroupCard` (row layout, photo left) with per-group
  `eventColors` fills.
- 2026-12-02, Claude (Agent C). Check-in popups (`checkin/InfoModal`) now match the
  onboarding location sheet exactly. They fade in, sit at the bottom, and have no handle
  or X. Tap the backdrop to dismiss. "Got it" sits in `PopupActions` in the lower right.
  They use `Icon` instead of emoji.
- 2026-12-02, Claude (Agent C). Added a "Check-in visibility" section to Settings. It's
  one `Toggle` row per hidden reason, in a `ListCard`, matching Notifications. These
  toggles decide who shows up in the hidden users list on "Other checked-in users".

- 2026-12-02, Claude (Agent C). Added `spread` and `subtitle` to `CheckinScaffold`.
  With `spread`, the title and content are spaced evenly down the screen instead of
  stacking at the top. It's on for the short check-in screens (intro, how, success,
  mutual, find, ideas, ended). List screens (users, records) stay top-aligned.

- 2026-12-01, Codex. Aligned Groups actions with Home's shared buttons. Added optional
  trailing icons and let compact and full-size buttons grow when their labels wrap.
- 2026-12-01, Codex. Aligned My Groups with Home's header and card styling. Added
  an edge-to-edge image option to `GroupImage`.
- 2026-12-01: `SpaceCard` redesign (photo is 3/4 of the card, caption-size meta with
  distance inline). "All nearby spaces" is now a horizontal row. Added
  `Button size="compact"`, used by "See more".
- 2026-12-01: Filters use a new `filter` icon. Removed the Reviews and Wifi groups;
  free wifi moved into Accessibility. Ratings are now 4.5+, 4.0+, 3.5+. Removed the
  filter group notes and added the "No fluff subtext" copy rule. `SpaceCard` gained a
  rating label (`Space.rating`).
- 2026-12-01: Added filters to the Home "See more" pages (`SpaceFilterSheet`,
  `BottomSheet`, `Chip`, and `data/spaceFilters.ts`). Sections now have 30 placeholder
  spaces, including museums. Added a `right` prop to `ScreenHeader`.
- 2026-12-01: Added pastel red and orange event colors, for a 6-hue rainbow. A popup's
  close X now shares the header row (`Panel title`). Removed the time-popup helper text,
  the builder's Who's joining (the whole group joins), the When row carets, and the
  Name and Where headers. Moods are multi-select. Added `PlaceSearchField` for every
  location edit. Deleted the old Choose a location page (`groups/details.tsx`).
- 2026-12-01: The builder's section titles are now questions, and mood choices are verb
  phrases. Event colors are 4 distinct hues in rainbow order, with no border or
  subtext. Required fields get a red outline and message. Added
  `dangerColors.border`.
- 2026-12-01: The plan builder has a Name section header. The When rows all have icons
  (clock, globe, repeat). Start and end are combined into one Time row. Times are
  edited with the new `ClockTimePicker` (typed, or tapped on a circular clock) instead
  of a scroll list.
- 2026-12-01: Event colors are now pastel card fills from existing tokens and hero
  colors, with no primary, accent, or disabled colors. Add to other calendars uses
  secondary buttons and a success popup. The solo calendar hides Who's joining, and its
  seed plans are solo only.
- 2026-12-01: Added a New group create page (`groups/new.tsx`) with name, friends,
  description, and "Save group". Added the Create flows pattern and the default-name
  placeholder exception. Added `Group.description`.
- 2026-12-01: The tab bar shows only on the four main pages and hides on every detail
  page. Documented the bar's current padding (bottom 15, no side inset) and its badge
  dot. Added the Headers and navigation, Home, and Brand graphics sections, and the
  primary and secondary `Button` spec.
- 2026-12-01: Rebuilt the plan builder as a calendar-style form (Forms pattern,
  `eventColors`, the `ListCard` style prop). Removed the "Generate plan" sticky footer.
- 2026-12-01: Created the file. Added the popup CTA rule (lower right, `PopupActions`),
  invite pattern, text field and `EditableTitle`/`FieldError`, text-only empty states,
  `shadowSpace`, day and price labels, and the tab bar spec.
