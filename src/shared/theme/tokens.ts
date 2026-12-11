/**
 * TypeScript mirror of the DESIGN.md front matter. Must not drift from it.
 */
import type { TextStyle } from 'react-native';

export type ColorScheme = 'light' | 'dark';

const light = {
  bg: '#F6F6F3',
  surface: '#FFFFFF',
  tint: '#ECECE7',
  ink: '#15171A',
  inkDim: '#5A5F66',
  line: '#DEDED8',
  gain: '#17723F',
  loss: '#B42318',
  assetGold: '#8A5E0C',
  asset1: '#2F6B4F',
  asset2: '#33589E',
  asset3: '#8A3F6E',
  scrim: '#15171A99',
};

const dark: typeof light = {
  bg: '#0F1113',
  surface: '#181B1E',
  tint: '#23272B',
  ink: '#EDEFF1',
  inkDim: '#A2A8AF',
  line: '#2B3035',
  gain: '#4DC48B',
  loss: '#FF8070',
  assetGold: '#D6A642',
  asset1: '#6FB894',
  asset2: '#86A6E6',
  asset3: '#D98BBE',
  scrim: '#000000B3',
};

export type Colors = typeof light;
export type ColorToken = keyof Colors;
export const colors: Record<ColorScheme, Colors> = { light, dark };

export const fonts = {
  regular: 'Geist_400Regular',
  medium: 'Geist_500Medium',
  semiBold: 'Geist_600SemiBold',
} as const;

type TypeStyle = Pick<TextStyle, 'fontFamily' | 'fontSize' | 'lineHeight' | 'letterSpacing'> & {
  tabular?: boolean;
  /** Upper bound for system font scaling (DESIGN.md §3). */
  maxScale?: number;
};

const style = (
  fontFamily: string,
  fontSize: number,
  lineHeight: number,
  letterSpacing = 0,
  extra: Partial<TypeStyle> = {},
): TypeStyle => ({
  fontFamily,
  fontSize,
  lineHeight: Math.round(fontSize * lineHeight),
  letterSpacing: fontSize * letterSpacing,
  ...extra,
});

export const type = {
  figureXl: style(fonts.semiBold, 56, 1.0, -0.03, { tabular: true, maxScale: 1.3 }),
  figureL: style(fonts.semiBold, 32, 1.05, -0.02, { tabular: true, maxScale: 1.3 }),
  figureM: style(fonts.medium, 18, 1.25, 0, { tabular: true }),
  headline: style(fonts.semiBold, 24, 1.2, -0.01),
  title: style(fonts.medium, 18, 1.3),
  body: style(fonts.regular, 16, 1.45),
  label: style(fonts.medium, 14, 1.3),
  caption: style(fonts.regular, 12, 1.35),
} as const;

export type TypeToken = keyof typeof type;

export const space = [0, 4, 8, 12, 16, 20, 24, 32, 40, 56] as const;

export const radius = {
  input: 12,
  block: 20,
  sheet: 28,
  full: 999,
} as const;

export const touchTarget = 48;

export const motion = {
  quick: 150,
  standard: 250,
  figure: 400,
} as const;
