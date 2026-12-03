import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { OnboardingScaffold } from "./OnboardingScaffold";
import { TextField } from "./TextField";
import { FieldError } from "./FieldError";
import { colors, font, spacing } from "../theme";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD = 6;

type Props = {
  title: string;
  subtitle?: string;
  submitLabel: string;
  /** Resolves to an error message to show, or undefined on success. */
  onSubmit: (email: string, password: string) => Promise<string | undefined>;
  switchPrompt: string;
  switchLabel: string;
  onSwitch: () => void;
  passwordPlaceholder: string;
};

/** Email + password form for sign up and log in (stepped like onboarding). */
export function AuthForm({
  title,
  subtitle,
  submitLabel,
  onSubmit,
  switchPrompt,
  switchLabel,
  onSwitch,
  passwordPlaceholder,
}: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const emailValid = EMAIL_RE.test(email.trim());
  const passwordValid = password.length >= MIN_PASSWORD;

  const submit = async () => {
    setAttempted(true);
    setError(undefined);
    if (!emailValid || !passwordValid || loading) return;
    setLoading(true);
    const message = await onSubmit(email, password);
    setLoading(false);
    if (message) setError(message);
  };

  return (
    <OnboardingScaffold
      step={0}
      total={0}
      hideProgress
      title={title}
      subtitle={subtitle}
      primaryLabel={submitLabel}
      onPrimary={submit}
      primaryLoading={loading}
    >
      <View style={styles.fields}>
        <TextField
          label="Email"
          value={email}
          onChangeText={(t) => {
            setEmail(t);
            setError(undefined);
          }}
          placeholder="What's your email?"
          valid={emailValid}
          error={attempted && !emailValid ? "Please enter a valid email." : undefined}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          autoFocus
        />
        <TextField
          label="Password"
          value={password}
          onChangeText={(t) => {
            setPassword(t);
            setError(undefined);
          }}
          placeholder={passwordPlaceholder}
          helper={`At least ${MIN_PASSWORD} characters.`}
          valid={passwordValid}
          error={
            attempted && !passwordValid
              ? `Use at least ${MIN_PASSWORD} characters.`
              : undefined
          }
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
        />
        {error ? <FieldError message={error} /> : null}

        <Pressable
          onPress={onSwitch}
          hitSlop={12}
          accessibilityRole="button"
          style={styles.switch}
        >
          <Text style={styles.switchText}>
            {switchPrompt} <Text style={styles.switchLink}>{switchLabel}</Text>
          </Text>
        </Pressable>
      </View>
    </OnboardingScaffold>
  );
}

const styles = StyleSheet.create({
  fields: { gap: spacing.lg },
  switch: { alignSelf: "center", paddingVertical: spacing.sm },
  switchText: { ...font.caption },
  switchLink: { ...font.label, color: colors.primary },
});
