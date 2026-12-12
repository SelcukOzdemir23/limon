import type { ColorToken } from '@/shared/theme/tokens';
import type { MessageKey } from '@/shared/i18n';

export const ASSET_IDS = [
  'USD',
  'EUR',
  'GBP',
  'GOLD_GRAM',
  'GOLD_QUARTER',
  'GOLD_HALF',
  'GOLD_FULL',
  'GOLD_REPUBLIC',
] as const;

export type AssetId = (typeof ASSET_IDS)[number];

export type Asset = {
  id: AssetId;
  kind: 'currency' | 'gold';
  unit: 'currency' | 'gram' | 'coin';
  nameKey: MessageKey;
  color: ColorToken;
  /** Decimal places when a price is shown. */
  decimals: number;
  /** Decimal places a quantity may have (002 data-model.md Asset.quantityDecimals). */
  quantityDecimals: 0 | 2;
};

/** data-model.md Asset; array order is the list order (Asset.order). */
export const ASSETS: readonly Asset[] = [
  {
    id: 'USD',
    kind: 'currency',
    unit: 'currency',
    nameKey: 'asset.USD',
    color: 'asset1',
    quantityDecimals: 2,
    decimals: 4,
  },
  {
    id: 'EUR',
    kind: 'currency',
    unit: 'currency',
    nameKey: 'asset.EUR',
    color: 'asset2',
    quantityDecimals: 2,
    decimals: 4,
  },
  {
    id: 'GBP',
    kind: 'currency',
    unit: 'currency',
    nameKey: 'asset.GBP',
    color: 'asset3',
    quantityDecimals: 2,
    decimals: 4,
  },
  {
    id: 'GOLD_GRAM',
    kind: 'gold',
    unit: 'gram',
    nameKey: 'asset.GOLD_GRAM',
    color: 'assetGold',
    quantityDecimals: 2,
    decimals: 2,
  },
  {
    id: 'GOLD_QUARTER',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_QUARTER',
    color: 'assetGold',
    quantityDecimals: 0,
    decimals: 0,
  },
  {
    id: 'GOLD_HALF',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_HALF',
    color: 'assetGold',
    quantityDecimals: 0,
    decimals: 0,
  },
  {
    id: 'GOLD_FULL',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_FULL',
    color: 'assetGold',
    quantityDecimals: 0,
    decimals: 0,
  },
  {
    id: 'GOLD_REPUBLIC',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_REPUBLIC',
    color: 'assetGold',
    quantityDecimals: 0,
    decimals: 0,
  },
];

export const assetById = (id: AssetId): Asset => {
  const asset = ASSETS.find((a) => a.id === id);
  if (!asset) throw new Error(`Unknown asset ${id}`);
  return asset;
};

export const isAssetId = (value: string): value is AssetId =>
  (ASSET_IDS as readonly string[]).includes(value);
