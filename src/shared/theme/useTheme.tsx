import { useColorScheme } from 'react-native';
import { colors, fields, type Colors, type ColorScheme, type Fields } from './tokens';

export type Theme = { scheme: ColorScheme; c: Colors; f: Fields };

/** Follows the system light/dark setting (constitution VI); `f` are the map fields. */
export function useTheme(): Theme {
  const scheme: ColorScheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { scheme, c: colors[scheme], f: fields[scheme] };
}
