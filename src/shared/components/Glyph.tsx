import Svg, { Circle, Path } from 'react-native-svg';

export type GlyphName =
  | 'overview'
  | 'goals'
  | 'settings'
  | 'up'
  | 'down'
  | 'flat'
  | 'dot'
  | 'ring'
  | 'link'
  | 'add'
  | 'check'
  | 'back'
  | 'next';

/** In-project glyphs, 2dp stroke, rounded joins (DESIGN.md §5). Decorative: hidden from readers. */
export function Glyph({
  name,
  color,
  size = 22,
}: {
  name: GlyphName;
  color: string;
  size?: number;
}) {
  const stroke = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    fill: 'none',
  } as const;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 22 22"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {name === 'overview' && <Path d="M4 17V11M9 17V5M14 17v-4M19 17V8" {...stroke} />}
      {name === 'goals' && (
        <>
          <Circle cx={11} cy={11} r={7} {...stroke} />
          <Circle cx={11} cy={11} r={2.5} {...stroke} />
        </>
      )}
      {name === 'settings' && (
        <>
          <Path d="M4 7h9M17 7h1M4 15h1M9 15h9" {...stroke} />
          <Circle cx={15} cy={7} r={2} {...stroke} />
          <Circle cx={7} cy={15} r={2} {...stroke} />
        </>
      )}
      {name === 'up' && <Path d="M11 5l7 11H4z" fill={color} />}
      {name === 'down' && <Path d="M11 17L4 6h14z" fill={color} />}
      {name === 'dot' && <Circle cx={11} cy={11} r={4} fill={color} />}
      {name === 'ring' && <Circle cx={11} cy={11} r={4} {...stroke} />}
      {name === 'link' && <Path d="M8 14l7-7M10 6h5v5" {...stroke} />}
      {name === 'add' && <Path d="M11 5v12M5 11h12" {...stroke} />}
      {name === 'check' && <Path d="M5 11.5l4 4 8-9" {...stroke} strokeWidth={2.5} />}
      {name === 'back' && <Path d="M13 5l-6 6 6 6" {...stroke} />}
      {name === 'next' && <Path d="M9 5l6 6-6 6" {...stroke} />}
      {name === 'flat' && <Path d="M5 11h12" {...stroke} />}
    </Svg>
  );
}
