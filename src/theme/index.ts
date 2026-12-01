/**
 * Spark design tokens.
 * Centralizing colors, spacing, radii and type keeps every screen consistent.
 */

export const colors = {
  // Brand (Spark kit v3: royal / spark-yellow / sky / mint / ink)
  primary: "#2A4FD6", // royal
  primaryDark: "#2342B8",
  primaryTint: "#EAEFFC", // selected / highlight backgrounds
  primaryTintBorder: "#C7D4F7",
  spark: "#FFD62E", // yellow — reserve for human/delight moments
  sky: "#7CC4F8",
  mint: "#C9F5A8",

  // Surfaces
  bg: "#FFFFFF",
  surface: "#F4F5F8",
  card: "#FFFFFF",
  border: "rgba(20,20,20,0.12)",

  // Text (ink)
  text: "#141414",
  textSecondary: "rgba(20,20,20,0.68)",
  textMuted: "rgba(20,20,20,0.45)",
  textOnPrimary: "#FFFFFF",

  // Status
  success: "#16A34A",
  successTint: "#E7F6EC",
  warning: "#B4690E",

  // Tag palette
  tagBlueBg: "#E3ECFF",
  tagBlueText: "#2347C5",
  tagYellowBg: "#FDECC2",
  tagYellowText: "#8A5A0B",
  tagGreenBg: "#E2F5E8",
  tagGreenText: "#1C7A3E",

  // Overlays (modal backdrops)
  overlay: "rgba(20,20,20,0.6)",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 999,
} as const;

export const font = {
  h1: { fontSize: 26, fontWeight: "700" as const, color: colors.text },
  h2: { fontSize: 20, fontWeight: "700" as const, color: colors.text },
  title: { fontSize: 17, fontWeight: "600" as const, color: colors.text },
  body: { fontSize: 15, fontWeight: "400" as const, color: colors.text },
  label: { fontSize: 14, fontWeight: "600" as const, color: colors.text },
  caption: { fontSize: 13, fontWeight: "400" as const, color: colors.textSecondary },
  small: { fontSize: 12, fontWeight: "400" as const, color: colors.textMuted },
} as const;

export const shadow = {
  card: {
    shadowColor: "#0B1220",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
} as const;

/**
 * Room a scroll container needs around `shadow.card` so the shadow isn't
 * clipped (offset 4 + blur 12). Pad horizontal carousels by these.
 */
export const shadowSpace = { top: spacing.sm, bottom: spacing.lg + spacing.xs } as const;

/**
 * Complex-flow palette (check-in → spark → meetup), taken from the Figma
 * "A8- [HE edits] complex task med-fi" page. Used only by src/app/checkin/ and
 * src/components/checkin/.
 */
export const checkinColors = {
  primary: "#1B3FCF", // filled pill buttons, shutter, progress fill, checked boxes
  link: "#063ED4", // --color-text-primary / --color-border-primary: links, outline buttons
  ink: "#1F2430", // headings, names, chip labels
  textSubtle: "#5B6472", // "Checked in 1 minute ago", secondary copy
  border: "#B9C0CB", // cards, chips, dropdown, progress track
  tint: "#EEF2FF", // shared-interest chips, selected rows, progress track
  avatarBg: "#9DB0F5",
  avatarText: "#1B2A6B",
  accent: "#FFE461", // --color-bg-accent-subtle: step circles, map/selfie frames
  subtle: "#F1F1F1", // --color-bg-subtle / --color-bg-disabled
  textOnPrimary: "#FFFFFF",
  icon: "#141414", // --color-icon-default (modal bullet icons)
  overlay: "rgba(0,0,0,0.8)", // modal backdrop
} as const;

/** Icon colors from the Figma "Icons" frame and the heart state component. */
export const iconColors = {
  default: "#141414", // icon/default stroke
  active: "#063ED4", // heart "pressed" (saved) fill + stroke
  activeSubtle: "#95B1FF", // heart "hover" fill (shown while pressing)
} as const;

/** Destructive actions (e.g. Delete account). */
export const dangerColors = {
  text: "#D92D20",
  tint: "#FEF3F2",
  /** Pastel red outline on a field that needs fixing. */
  border: "#F4A9A1",
} as const;

/** Toggle colors from the Figma "Toggle" component (1033:400). */
export const toggleColors = {
  offTrack: "#F1F1F1",
  offThumb: "#B8B8B8",
  onTrack: "#FFFFFF",
  on: "#063ED4", // outline + thumb
} as const;

/**
 * Event colors a user can pick for a plan. Each one fills the plan's card in
 * the calendar, with ink text on top (all pass AA contrast with `colors.text`).
 * Pastels only, reused from existing tokens and space hero colors. Never the
 * primary, accent (spark/sky/mint), or disabled colors. Keys are stored on the
 * plan (`Plan.color`).
 */
export const eventColors = {
  // One per hue, in rainbow order (left to right in the picker).
  red: "#FAD0CB",
  orange: "#FDD9B8",
  yellow: colors.tagYellowBg, // #FDECC2
  green: "#BFE6C8", // space hero color
  blue: "#C9D6FF", // space hero color
  purple: "#E7CDFB", // space hero color
} as const;
export type EventColor = keyof typeof eventColors;

/** Toast notifications (e.g. "Saved to your favorites!"). Use for every toast. */
export const toastStyle = {
  paddingVertical: 17,
  paddingHorizontal: 16,
  radius: radius.lg,
} as const;
