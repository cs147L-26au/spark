import { useRouter } from "expo-router";
import { AuthForm } from "../../components/AuthForm";
import { useApp } from "../../state/AppStore";

/** Create an account, then continue into onboarding. */
export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useApp();

  return (
    <AuthForm
      title="Create your account"
      subtitle="Your profile is saved, so you can log in on any phone."
      submitLabel="Create account"
      passwordPlaceholder="What should your password be?"
      switchPrompt="Already have an account?"
      switchLabel="Log in"
      onSwitch={() => router.replace("/(auth)/login")}
      onSubmit={async (email, password) => {
        const res = await signUp(email, password);
        if (res.error) return res.error;
        if (res.needsConfirm) return "Check your email to confirm your account. Then log in.";
        router.push("/(onboarding)/intro");
        return undefined;
      }}
    />
  );
}
