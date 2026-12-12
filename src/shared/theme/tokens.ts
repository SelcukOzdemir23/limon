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

/**
 * Map fields: the asset colours, soft in both themes, each with its fixed text colour.
 * `text` is also the mark colour (goal tracks, swatches): it holds 3:1 on `bg`.
 */
const fieldsLight = {
  goldGram: { fill: '#F6D98A', text: '#4A3505' },
  goldCoin: { fill: '#FBEDC4', text: '#4A3505' },
  usd: { fill: '#CDEBD9', text: '#0E4A30' },
  eur: { fill: '#D9E3FB', text: '#1A3A8F' },
  gbp: { fill: '#F2DCE8', text: '#6A2251' },
  other: { fill: '#ECECE6', text: '#45453F' },
};

const fieldsDark: typeof fieldsLight = {
  goldGram: { fill: '#4E3D12', text: '#F7DC8F' },
  goldCoin: { fill: '#3B3322', text: '#F4E2B0' },
  usd: { fill: '#173D2B', text: '#A9DFC0' },
  eur: { fill: '#1D2D57', text: '#C0D0F8' },
  gbp: { fill: '#401F34', text: '#EDC6DC' },
  other: { fill: '#2A2A27', text: '#D2D2CB' },
};

export type Fields = typeof fieldsLight;
export const fields: Record<ColorScheme, Fields> = { light: fieldsLight, dark: fieldsDark };

export type FieldToken = keyof Fields;

export const fonts = {
  regular: 'Nunito_400Regular',
  medium: 'Nunito_600SemiBold',
  bold: 'Nunito_800ExtraBold',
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
  figureXl: style(fonts.bold, 38, 1.1, -0.02, { tabular: true, maxScale: 1.3 }),
  figureL: style(fonts.bold, 24, 1.15, -0.01, { tabular: true, maxScale: 1.3 }),
  figureM: style(fonts.bold, 17, 1.25, 0, { tabular: true }),
  headline: style(fonts.bold, 26, 1.2, -0.01),
  title: style(fonts.medium, 16, 1.3),
  body: style(fonts.regular, 16, 1.45),
  label: style(fonts.medium, 14, 1.3),
  caption: style(fonts.regular, 13, 1.35),
} as const;

export type TypeToken = keyof typeof type;

export const space = [0, 4, 8, 12, 16, 20, 24, 32, 40, 56] as const;

export const radius = {
  input: 14,
  tile: 20,
  row: 20,
  sheet: 28,
  full: 999,
} as const;

/** Pay haritası layout rules (DESIGN.md `map`). */
export const map = {
  gap: 8,
  minShare: 0.05,
  minSide: 56,
} as const;

export const touchTarget = 48;

export const motion = {
  quick: 120,
  standard: 250,
  figure: 400,
} as const;
