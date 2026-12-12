import { useEffect, useMemo } from 'react';
import { AppState } from 'react-native';
import { DarkTheme, DefaultTheme, NavigationContainer, type Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nProvider } from '@/shared/i18n';
import { useLanguage } from '@/shared/i18n/language';
import { ErrorBoundary } from '@/shared/components/ErrorBoundary';
import { useTheme } from '@/shared/theme/useTheme';
import { usePrices } from '@/features/prices/store';
import { useGoals } from '@/features/goals/store';
import { useLedger } from '@/features/ledger/store';
import { useYardstick } from '@/features/yardstick/store';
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

/**
 * The yardstick follows the prices: every accepted quote becomes the day's record, and
 * every finished price refresh may bring newer history (003 research R5, R6).
 */
function useYardstickSync() {
  useEffect(() => {
    void useYardstick
      .getState()
      .load()
      .then(async () => {
        const yard = useYardstick.getState();
        await yard.record(usePrices.getState().quotes.values());
        await yard.refreshHistory();
      })
      .catch(() => undefined); // a failed record write is retried with the next quotes
    return usePrices.subscribe((state, prev) => {
      const yard = useYardstick.getState();
      if (!yard.loaded) return;
      if (state.quotes !== prev.quotes) void yard.record(state.quotes.values());
      if (prev.refreshing && !state.refreshing) void yard.refreshHistory();
    });
  }, []);
}

export default function App() {
  const { c, scheme } = useTheme();
  const pricesLoaded = usePrices((s) => s.loaded);
  const ledgerLoaded = useLedger((s) => s.loaded);
  const yardstickLoaded = useYardstick((s) => s.loaded);
  const goalsLoaded = useGoals((s) => s.loaded);
  const languageLoaded = useLanguage((s) => s.loaded);
  usePriceSync();
  useYardstickSync();

  useEffect(() => {
    void useLedger.getState().load();
    void useGoals.getState().load();
    void useLanguage.getState().load();
  }, []);

  // The splash stays until prices, transactions, the unit, goals and the language are read.
  useEffect(() => {
    if (pricesLoaded && ledgerLoaded && yardstickLoaded && goalsLoaded && languageLoaded) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [pricesLoaded, ledgerLoaded, yardstickLoaded, goalsLoaded, languageLoaded]);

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
