import { useRouter } from "expo-router";
import { AuthForm } from "../../components/AuthForm";
import { useApp } from "../../state/AppStore";

/** Log in. A saved profile skips onboarding; otherwise finish it now. */
export default function LogInScreen() {
  const router = useRouter();
  const { logIn } = useApp();

  return (
    <AuthForm
      title="Welcome back"
      subtitle="Log in to pick up where you left off."
      submitLabel="Log in"
      passwordPlaceholder="What's your password?"
      switchPrompt="New to Spark?"
      switchLabel="Create an account"
      onSwitch={() => router.replace("/(auth)/signup")}
      onSubmit={async (email, password) => {
        const res = await logIn(email, password);
        if (res.error) return res.error;
        if (!res.hasProfile) {
          router.replace("/(onboarding)/intro");
          return undefined;
        }
        // Load spaces near their saved city, then land on Home.
        router.replace("/(onboarding)/finding");
        return undefined;
      }}
    />
  );
}
