import { useColorScheme } from 'react-native';
import { colors, type Colors, type ColorScheme } from './tokens';

export type Theme = { scheme: ColorScheme; c: Colors };

/** Follows the system light/dark setting (constitution VI). */
export function useTheme(): Theme {
  const scheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, c: colors[scheme] };
}
