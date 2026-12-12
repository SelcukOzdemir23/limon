/**
 * TypeScript mirror of the DESIGN.md front matter. Must not drift from it.
 */
import type { TextStyle } from 'react-native';

export type ColorScheme = 'light' | 'dark';

const light = {
  bg: '#FFFFFF',
  tint: '#F1F1EC',
  ink: '#151515',
  inkDim: '#5E5E58',
  line: '#E4E4DE',
  gain: '#17723F',
  loss: '#B42318',
  lemon: '#F2D53C',
  onLemon: '#151515',
  scrim: '#15151599',
};

const dark: typeof light = {
  bg: '#0F0F0E',
  tint: '#1F1F1D',
  ink: '#F2F2EE',
  inkDim: '#A6A6A0',
  line: '#2A2A27',
  gain: '#4DC48B',
  loss: '#FF8070',
  lemon: '#E8CB34',
  onLemon: '#151515',
  scrim: '#000000B3',
};

export type Colors = typeof light;
export type ColorToken = keyof Colors;
export const colors: Record<ColorScheme, Colors> = { light, dark };

/** Map fields: the asset colours, the same in both themes, each with its fixed text colour. */
export const fields = {
  goldGram: { fill: '#E3A521', text: '#151515' },
  goldCoin: { fill: '#F4D27C', text: '#151515' },
  usd: { fill: '#1E7A55', text: '#FFFFFF' },
  eur: { fill: '#2D58CF', text: '#FFFFFF' },
  gbp: { fill: '#9C3F7A', text: '#FFFFFF' },
  other: { fill: '#8C8C86', text: '#151515' },
} as const;

export type FieldToken = keyof typeof fields;

export const fonts = {
  regular: 'Archivo_400Regular',
  medium: 'Archivo_500Medium',
  bold: 'Archivo_700Bold',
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
  figureXl: style(fonts.bold, 40, 1.05, -0.03, { tabular: true, maxScale: 1.3 }),
  figureL: style(fonts.bold, 24, 1.1, -0.02, { tabular: true, maxScale: 1.3 }),
  figureM: style(fonts.medium, 17, 1.25, 0, { tabular: true }),
  headline: style(fonts.bold, 26, 1.15, -0.02),
  title: style(fonts.medium, 16, 1.3),
  body: style(fonts.regular, 16, 1.45),
  label: style(fonts.medium, 14, 1.3),
  caption: style(fonts.regular, 13, 1.35),
} as const;

export type TypeToken = keyof typeof type;

export const space = [0, 4, 8, 12, 16, 20, 24, 32, 40, 56] as const;

export const radius = {
  input: 10,
  tile: 6,
  map: 16,
  row: 16,
  sheet: 24,
  full: 999,
} as const;

/** Pay haritası layout rules (DESIGN.md `map`). */
export const map = {
  gap: 2,
  minShare: 0.05,
  minSide: 56,
} as const;

export const touchTarget = 48;

export const motion = {
  quick: 120,
  standard: 250,
  figure: 400,
} as const;
