import { useWindowDimensions } from 'react-native';

/** True when the system font is set large enough that side-by-side rows must stack. */
export function useLargeText(): boolean {
  return useWindowDimensions().fontScale >= 1.5;
}
