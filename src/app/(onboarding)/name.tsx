import { useState } from "react";
import { View } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { OnboardingScaffold } from "../../components/OnboardingScaffold";
import { TextField } from "../../components/TextField";
import { useApp } from "../../state/AppStore";

const USERNAME_RE = /^[a-z0-9_]+$/;

export default function NameScreen() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const isEdit = edit === "1";
  const { onboarding, setName, setUsername } = useApp();
  const [attempted, setAttempted] = useState(false);

  const name = onboarding.name;
  const username = onboarding.username;

  const usernameValid = username.length > 0 && USERNAME_RE.test(username);
  const usernameError =
    attempted && username.length === 0
      ? "Please enter a username."
      : attempted && !USERNAME_RE.test(username)
      ? "Use lowercase letters, numbers, and underscores only."
      : undefined;

  const canContinue = name.trim().length > 0 && usernameValid;

  const onContinue = () => {
    if (!canContinue) {
      setAttempted(true);
      return;
    }
    // Editing a single field from the confirm screen → go straight back.
    if (isEdit) {
      router.back();
      return;
    }
    router.push("/(onboarding)/interests");
  };

  return (
    <OnboardingScaffold
      step={1}
      total={5}
      title="What's your name?"
      primaryLabel={isEdit ? "Save" : "Continue"}
      onPrimary={onContinue}
    >
      <View style={{ gap: 20 }}>
        <TextField
          label="Name"
          value={name}
          onChangeText={setName}
          placeholder="What's your name?"
          helper="This is how people will see you on Spark."
          valid={name.trim().length > 0}
          autoCapitalize="words"
          autoCorrect={false}
          autoFocus
        />
        <TextField
          label="Username"
          value={username}
          onChangeText={(t) => setUsername(t.toLowerCase().replace(/\s/g, ""))}
          placeholder="What should your username be?"
          helper="Please use lowercase letters, numbers, and underscores only."
          valid={usernameValid}
          error={usernameError}
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={20}
        />
      </View>
    </OnboardingScaffold>
  );
}
