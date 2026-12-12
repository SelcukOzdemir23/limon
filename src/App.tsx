import { useEffect, useMemo } from 'react';
import { AppState } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nProvider } from '@/shared/i18n';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { useTheme } from '@/shared/theme/useTheme';
import { usePrices } from '@/features/prices/store';
import { useLedger } from '@/features/ledger/store';
import { RootStack } from '@/navigation/RootStack';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** Cached prices first, then a refresh on start and on every return to the foreground. */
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

export default function App() {
  const { c, scheme } = useTheme();
  const pricesLoaded = usePrices((s) => s.loaded);
  const ledgerLoaded = useLedger((s) => s.loaded);
  usePriceSync();

  useEffect(() => {
    void useLedger.getState().load();
  }, []);

  // The splash stays until prices and transactions are read, so nothing flashes empty.
  useEffect(() => {
    if (pricesLoaded && ledgerLoaded) SplashScreen.hideAsync().catch(() => undefined);
  }, [pricesLoaded, ledgerLoaded]);

  const navTheme = useMemo<Theme>(() => {
    const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: c.ink,
        background: c.bg,
        card: c.surface,
        text: c.ink,
        border: c.line,
        notification: c.ink,
      },
    };
  }, [scheme, c]);

  return (
    <SafeAreaProvider>
      <I18nProvider>
        <ErrorBoundary>
          <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
          <NavigationContainer theme={navTheme}>
            <RootStack />
          </NavigationContainer>
        </ErrorBoundary>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
