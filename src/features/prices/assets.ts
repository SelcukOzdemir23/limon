import type { FieldToken } from '@/shared/theme/tokens';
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
  /** Its map field (DESIGN.md §2, 008 contracts/fields.md). */
  field: FieldToken;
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
    field: 'usd',
    quantityDecimals: 2,
    decimals: 4,
  },
  {
    id: 'EUR',
    kind: 'currency',
    unit: 'currency',
    nameKey: 'asset.EUR',
    field: 'eur',
    quantityDecimals: 2,
    decimals: 4,
  },
  {
    id: 'GBP',
    kind: 'currency',
    unit: 'currency',
    nameKey: 'asset.GBP',
    field: 'gbp',
    quantityDecimals: 2,
    decimals: 4,
  },
  {
    id: 'GOLD_GRAM',
    kind: 'gold',
    unit: 'gram',
    nameKey: 'asset.GOLD_GRAM',
    field: 'goldGram',
    quantityDecimals: 2,
    decimals: 2,
  },
  {
    id: 'GOLD_QUARTER',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_QUARTER',
    field: 'goldCoin',
    quantityDecimals: 0,
    decimals: 0,
  },
  {
    id: 'GOLD_HALF',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_HALF',
    field: 'goldCoin',
    quantityDecimals: 0,
    decimals: 0,
  },
  {
    id: 'GOLD_FULL',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_FULL',
    field: 'goldCoin',
    quantityDecimals: 0,
    decimals: 0,
  },
  {
    id: 'GOLD_REPUBLIC',
    kind: 'gold',
    unit: 'coin',
    nameKey: 'asset.GOLD_REPUBLIC',
    field: 'goldCoin',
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
