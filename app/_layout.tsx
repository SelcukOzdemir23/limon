import { useEffect } from 'react';
import { AppState } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  Geist_400Regular,
  Geist_500Medium,
  Geist_600SemiBold,
  useFonts,
} from '@expo-google-fonts/geist';
import { I18nProvider } from '@/shared/i18n';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { useTheme } from '@/shared/theme/useTheme';
import { usePrices } from '@/features/prices/store';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** Cached prices first, then a refresh on start and on every return to the foreground (R6). */
function usePriceSync() {
  useEffect(() => {
    const { load, refresh } = usePrices.getState();
    load()
      .catch(() => undefined) // an unreadable cache leaves the list empty; the refresh fills it
      .finally(() => refresh({ auto: true }));
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void usePrices.getState().refresh({ auto: true });
    });
    return () => sub.remove();
  }, []);
}

export default function RootLayout() {
  const { c, scheme } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Geist_400Regular,
    Geist_500Medium,
    Geist_600SemiBold,
  });
  const ready = fontsLoaded || fontError !== null;
  usePriceSync();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <I18nProvider>
        <ErrorBoundary>
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }} />
        </ErrorBoundary>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
