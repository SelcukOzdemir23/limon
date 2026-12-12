import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { getLocales } from 'expo-localization';
import { en, type Catalog, type MessageKey } from './en';
import { tr } from './tr';
import { useLanguage } from './language';

export type Locale = 'tr' | 'en';
export type { MessageKey } from './en';
export type Params = Record<string, string | number>;

const catalogs: Record<Locale, Catalog> = { en, tr };

/** Turkish device → Turkish, anything else → English (FR-013). */
export function detectLocale(languageCode: string | null | undefined): Locale {
  return languageCode?.toLowerCase().startsWith('tr') ? 'tr' : 'en';
}

export function translate(locale: Locale, key: MessageKey, params: Params = {}): string {
  return catalogs[locale][key].replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  );
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Wall-clock time of an epoch, `14:32`. */
export function formatClock(epochMs: number): string {
  const d = new Date(epochMs);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** `14:32` today, otherwise `11.12 14:32` (tr) or `12/11 14:32` (en). */
export function formatStamp(locale: Locale, epochMs: number, now: number): string {
  const d = new Date(epochMs);
  const n = new Date(now);
  const sameDay = d.toDateString() === n.toDateString();
  if (sameDay) return formatClock(epochMs);
  const date =
    locale === 'tr'
      ? `${pad(d.getDate())}.${pad(d.getMonth() + 1)}`
      : `${pad(d.getMonth() + 1)}/${pad(d.getDate())}`;
  return `${date} ${formatClock(epochMs)}`;
}

/** Age in words; never negative when the device clock moved back. */
export function formatAge(locale: Locale, ageMs: number): string {
  const minutes = Math.floor(Math.max(0, ageMs) / 60_000);
  if (minutes < 1) return translate(locale, 'age.now');
  if (minutes < 60) return translate(locale, 'age.minutes', { n: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return translate(locale, 'age.hours', { n: hours });
  return translate(locale, 'age.days', { n: Math.floor(hours / 24) });
}

export interface I18n {
  locale: Locale;
  t: (key: MessageKey, params?: Params) => string;
}

const readLocale = (): Locale => detectLocale(getLocales()[0]?.languageCode);

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [system, setSystem] = useState<Locale>(readLocale);
  const choice = useLanguage((s) => s.choice);
  const locale = choice === 'system' ? system : choice;

  // The device language can change while the app is in the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setSystem(readLocale());
    });
    return () => sub.remove();
  }, []);

  const value = useMemo<I18n>(
    () => ({ locale, t: (key, params) => translate(locale, key, params) }),
    [locale],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
