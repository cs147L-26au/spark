import { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, TextInput, View, type TextStyle, type StyleProp } from "react-native";
import { colors, spacing } from "../theme";
import { FieldError } from "./FieldError";

/**
 * A header the user can rename in place: tap the text (or the `edit` button)
 * and it turns into an input with the cursor at the end. Shows two lines with
 * "..." when not editing. Saving empty text is blocked with a FieldError that
 * stays until the user types something.
 */
export function EditableTitle({
  value,
  onSave,
  placeholder,
  style,
  edit,
  editing: editingProp,
  onEditingChange,
  emptyMessage = "Enter a name to continue.",
  maxLength = 60,
}: {
  value: string;
  onSave: (value: string) => void;
  /** A short question, e.g. "What's your group called?" */
  placeholder: string;
  style?: StyleProp<TextStyle>;
  /** Pencil button rendered right after the text. Receives a `start` callback. */
  edit?: (start: () => void) => React.ReactNode;
  editing?: boolean;
  onEditingChange?: (editing: boolean) => void;
  emptyMessage?: string;
  maxLength?: number;
}) {
  const [editingState, setEditingState] = useState(false);
  const editing = editingProp ?? editingState;
  const [draft, setDraft] = useState(value);
  const [error, setError] = useState(false);
  const input = useRef<React.ComponentRef<typeof TextInput>>(null);

  const setEditing = (next: boolean) => {
    setEditingState(next);
    onEditingChange?.(next);
  };

  useEffect(() => {
    if (!editing) setDraft(value);
  }, [value, editing]);

  function start() {
    setDraft(value);
    setError(false);
    setEditing(true);
  }

  function finish() {
    const trimmed = draft.trim();
    if (!trimmed) {
      // Keep the keyboard up and show the error until there's text.
      setError(true);
      input.current?.focus();
      return;
    }
    if (trimmed !== value) onSave(trimmed);
    setEditing(false);
  }

  if (!editing) {
    return (
      <View style={styles.row}>
        <Text
          accessibilityRole="header"
          accessibilityHint="Double tap to rename"
          onPress={start}
          numberOfLines={2}
          ellipsizeMode="tail"
          style={[style, styles.shrink]}
        >
          {value}
        </Text>
        {edit?.(start)}
      </View>
    );
  }

  return (
    <View>
      <TextInput
        ref={input}
        accessibilityLabel={placeholder}
        value={draft}
        onChangeText={(text) => {
          setDraft(text);
          if (text.trim()) setError(false);
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoFocus
        // Put the cursor after the last character when editing starts.
        onFocus={() => {
          const end = draft.length;
          input.current?.setSelection?.(end, end);
        }}
        maxLength={maxLength}
        multiline
        submitBehavior="submit"
        returnKeyType="done"
        onSubmitEditing={finish}
        onBlur={() => { if (draft.trim()) finish(); else setError(true); }}
        cursorColor={colors.primary}
        selectionColor={colors.primary}
        style={[style, styles.input]}
      />
      {error && <FieldError message={emptyMessage} />}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  shrink: { flexShrink: 1 },
  input: {
    padding: 0,
    paddingBottom: spacing.xs,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    textAlignVertical: "top",
  },
});
