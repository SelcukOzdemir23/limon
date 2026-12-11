import type { AssetId } from '../assets';
import type { SourceAdapter, SourceId } from '../types';
import { altinkaynak } from './altinkaynak';
import { tcmb } from './tcmb';
import { truncgil } from './truncgil';

/** The registry, in fallback order (research R1). Every source the app may contact. */
export const SOURCES: readonly SourceAdapter[] = [truncgil, altinkaynak, tcmb];

export const sourceById = (id: SourceId): SourceAdapter => {
  const source = SOURCES.find((s) => s.id === id);
  if (!source) throw new Error(`Unknown source ${id}`);
  return source;
};

/** Sources that cover an asset, in fallback order. */
export const sourceOrder = (asset: AssetId, sources: readonly SourceAdapter[] = SOURCES) =>
  sources.filter((s) => s.assets.includes(asset));
