import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Svg, { Circle, Line } from "react-native-svg";
import { colors, font, radius, spacing } from "../theme";
import { FieldError } from "./FieldError";

const FACE = 240;
const CENTER = FACE / 2;
const NUMBER_RADIUS = 92;
const NUMBER_SIZE = 36;

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

/** Position on the face for slot `i` of 12 (0 = top, clockwise). */
function slot(i: number, r = NUMBER_RADIUS) {
  const angle = (i / 12) * 2 * Math.PI - Math.PI / 2;
  return { x: CENTER + r * Math.cos(angle), y: CENTER + r * Math.sin(angle) };
}

/**
 * Time picker with a circular clock face, like Google Calendar / Android.
 * Type the hour and minute directly, or tap numbers on the clock. Picking an
 * hour moves on to minutes. `value` is minutes after midnight.
 */
export function ClockTimePicker({ value, onChange }: { value: number; onChange: (minutes: number) => void }) {
  const hour24 = Math.floor(value / 60);
  const minute = value % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const pm = hour24 >= 12;

  const [mode, setMode] = useState<"hour" | "minute">("hour");
  const [hourText, setHourText] = useState(String(hour12));
  const [minuteText, setMinuteText] = useState(String(minute).padStart(2, "0"));
  const [error, setError] = useState<string>();

  // Keep the typed fields in sync when the clock face changes the value.
  useEffect(() => {
    setHourText(String(hour12));
    setMinuteText(String(minute).padStart(2, "0"));
  }, [hour12, minute]);

  const set = (h12: number, m: number, isPm: boolean) => onChange(((h12 % 12) + (isPm ? 12 : 0)) * 60 + m);

  function commitHour() {
    const h = Number(hourText);
    if (!Number.isInteger(h) || h < 1 || h > 12) {
      setError("Enter an hour from 1 to 12.");
      return;
    }
    setError(undefined);
    set(h, minute, pm);
  }

  function commitMinute() {
    const m = Number(minuteText);
    if (!Number.isInteger(m) || m < 0 || m > 59 || minuteText === "") {
      setError("Enter minutes from 00 to 59.");
      return;
    }
    setError(undefined);
    set(hour12, m, pm);
  }

  const selectedIndex = mode === "hour" ? HOURS.indexOf(hour12) : minute / 5;
  // Minutes that aren't on a 5-minute mark still point the hand at the right spot.
  const hand = slot(selectedIndex, NUMBER_RADIUS - NUMBER_SIZE / 2);

  return (
    <View style={styles.wrap}>
      <View style={styles.readout}>
        <TextInput
          accessibilityLabel="Hour"
          value={hourText}
          onChangeText={(t) => setHourText(t.replace(/\D/g, "").slice(0, 2))}
          onFocus={() => setMode("hour")}
          onEndEditing={commitHour}
          onSubmitEditing={commitHour}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={2}
          selectTextOnFocus
          cursorColor={colors.primary}
          selectionColor={colors.primary}
          style={[styles.field, mode === "hour" && styles.fieldActive]}
        />
        <Text style={styles.colon}>:</Text>
        <TextInput
          accessibilityLabel="Minutes"
          value={minuteText}
          onChangeText={(t) => setMinuteText(t.replace(/\D/g, "").slice(0, 2))}
          onFocus={() => setMode("minute")}
          onEndEditing={commitMinute}
          onSubmitEditing={commitMinute}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={2}
          selectTextOnFocus
          cursorColor={colors.primary}
          selectionColor={colors.primary}
          style={[styles.field, mode === "minute" && styles.fieldActive]}
        />
        <View style={styles.period} accessibilityRole="radiogroup">
          {(["AM", "PM"] as const).map((label) => {
            const active = (label === "PM") === pm;
            return (
              <Pressable
                key={label}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => set(hour12, minute, label === "PM")}
                style={[styles.periodOption, active && styles.periodActive]}
              >
                <Text style={[styles.periodText, active && styles.periodTextActive]}>{label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {error && <FieldError message={error} />}

      <View style={styles.face} accessibilityLabel={mode === "hour" ? "Clock, pick an hour" : "Clock, pick minutes"}>
        <Svg width={FACE} height={FACE} style={StyleSheet.absoluteFill}>
          <Circle cx={CENTER} cy={CENTER} r={CENTER} fill={colors.surface} />
          <Line x1={CENTER} y1={CENTER} x2={hand.x} y2={hand.y} stroke={colors.primary} strokeWidth={2} />
          <Circle cx={CENTER} cy={CENTER} r={4} fill={colors.primary} />
        </Svg>
        {(mode === "hour" ? HOURS : MINUTES).map((n, i) => {
          const { x, y } = slot(i);
          const active = mode === "hour" ? n === hour12 : n === minute;
          const label = mode === "hour" ? String(n) : String(n).padStart(2, "0");
          return (
            <Pressable
              key={n}
              accessibilityRole="button"
              accessibilityLabel={mode === "hour" ? `${n} o'clock` : `${label} minutes`}
              accessibilityState={{ selected: active }}
              onPress={() => {
                setError(undefined);
                if (mode === "hour") {
                  set(n, minute, pm);
                  setMode("minute");
                } else {
                  set(hour12, n, pm);
                }
              }}
              style={[styles.number, { left: x - NUMBER_SIZE / 2, top: y - NUMBER_SIZE / 2 }, active && styles.numberActive]}
            >
              <Text style={[styles.numberText, active && styles.numberTextActive]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", gap: spacing.md },
  readout: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  field: {
    ...font.h1,
    width: 64,
    height: 56,
    textAlign: "center",
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 0,
  },
  fieldActive: { borderColor: colors.primary, backgroundColor: colors.primaryTint, color: colors.primaryDark },
  colon: { ...font.h1 },
  period: { marginLeft: spacing.sm, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md, overflow: "hidden" },
  periodOption: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs, minHeight: 26, justifyContent: "center" },
  periodActive: { backgroundColor: colors.primaryTint },
  periodText: { ...font.label, color: colors.textSecondary },
  periodTextActive: { color: colors.primaryDark },
  face: { width: FACE, height: FACE },
  number: {
    position: "absolute",
    width: NUMBER_SIZE,
    height: NUMBER_SIZE,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  numberActive: { backgroundColor: colors.primary },
  numberText: { ...font.body, fontWeight: "600" },
  numberTextActive: { color: colors.textOnPrimary },
});
