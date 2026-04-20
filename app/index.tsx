// Root index — smart redirect based on auth state
import { Redirect } from 'expo-router';
import { useUserStore } from '../stores/userStore';

export default function Index() {
  const { isAuthenticated, isLoading, user } = useUserStore();

  // Still loading session from Supabase
  if (isLoading) return null;

  // Not logged in → go to login
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  // Logged in but hasn't completed onboarding
  if (!user?.onboarding_completed) {
    return <Redirect href="/(onboarding)/flow" />;
  }

  // Fully set up → go to home dashboard
  return <Redirect href="/(tabs)/home" />;
}
