import type { MessageKey } from '@/shared/i18n';

/** data-model.md Yardstick.id, in switch order (spec FR-001). */
export const YARDSTICK_IDS = ['TRY', 'USD', 'EUR', 'GOLD_GRAM'] as const;

export type YardstickId = (typeof YARDSTICK_IDS)[number];
/** A unit other than lira: it needs a price, today and on past dates. */
export type ForeignUnit = Exclude<YardstickId, 'TRY'>;

export type Yardstick = {
  id: YardstickId;
  /** The catalog asset that prices it today; none for lira. */
  asset: ForeignUnit | null;
  /** Display precision (FR-015). */
  decimals: 2;
  /** Short label on the switch, and the full name for screen readers. */
  labelKey: MessageKey;
  nameKey: MessageKey;
};

export const YARDSTICKS: readonly Yardstick[] = [
  { id: 'TRY', asset: null, decimals: 2, labelKey: 'yard.TRY', nameKey: 'yard.TRY.name' },
  { id: 'USD', asset: 'USD', decimals: 2, labelKey: 'yard.USD', nameKey: 'yard.USD.name' },
  { id: 'EUR', asset: 'EUR', decimals: 2, labelKey: 'yard.EUR', nameKey: 'yard.EUR.name' },
  {
    id: 'GOLD_GRAM',
    asset: 'GOLD_GRAM',
    decimals: 2,
    labelKey: 'yard.GOLD_GRAM',
    nameKey: 'yard.GOLD_GRAM.name',
  },
];

export const FOREIGN_UNITS: readonly ForeignUnit[] = ['USD', 'EUR', 'GOLD_GRAM'];

export const isYardstickId = (value: unknown): value is YardstickId =>
  typeof value === 'string' && (YARDSTICK_IDS as readonly string[]).includes(value);
