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
