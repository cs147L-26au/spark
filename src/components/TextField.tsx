import { useState } from "react";
import { View, Text, TextInput, StyleSheet, TextInputProps } from "react-native";
import { colors, radius } from "../theme";
import { Icon } from "./Icon";

type Props = {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  /** Neutral hint shown under the field. */
  helper?: string;
  /** Error message; overrides helper and turns the field red. */
  error?: string;
  /** Show a green check + border when the value is valid. */
  valid?: boolean;
} & Pick<
  TextInputProps,
  | "accessibilityLabel"
  | "autoCapitalize"
  | "autoCorrect"
  | "keyboardType"
  | "maxLength"
  | "autoFocus"
  | "secureTextEntry"
  | "textContentType"
  | "autoComplete"
>;

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  helper,
  error,
  valid = false,
  ...inputProps
}: Props) {
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? "#E5484D"
    : valid
    ? colors.success
    : focused
    ? colors.primary
    : colors.border;

  return (
    <View style={styles.wrap}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.inputRow, { borderColor }]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          {...inputProps}
        />
        {valid && !error ? <Icon name="check" size={18} color={colors.success} /> : null}
      </View>
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : helper ? (
        <Text style={styles.helper}>{helper}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    backgroundColor: colors.bg,
  },
  input: { flex: 1, height: 50, fontSize: 16, color: colors.text },
  helper: { fontSize: 12, color: colors.textMuted },
  error: { fontSize: 12, color: "#E5484D", fontWeight: "500" },
});
