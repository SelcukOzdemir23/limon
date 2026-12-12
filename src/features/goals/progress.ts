import { assetById, isAssetId } from '@/features/prices/assets';
import type { NumberLocale } from '@/shared/money/minor4';
import { parseQuantity, type InputError } from '@/features/ledger/input';
import type { GoalDraft, GoalProgress } from './types';

/** data-model.md Goal.name: at most this many characters after trimming. */
export const NAME_MAX = 60;

/** Where a goal stands today (research R2); `fill` is for the track only. */
export function progress(target: bigint, held: bigint): GoalProgress {
  if (held < target) {
    // Display only: a ratio in [0, 1) as a plain number, with four digits kept.
    const fill = held <= 0n ? 0 : Number((held * 10000n) / target) / 10000;
    return { state: 'short', held, target, left: target - held, fill };
  }
  if (held === target) return { state: 'reached', held, target, fill: 1 };
  return { state: 'over', held, target, over: held - target, fill: 1 };
}

export type GoalInput = { name: string; asset: string; target: string; targetMonth: string | null };

export type GoalErrors = { name?: 'empty' | 'long'; asset?: 'unknown'; target?: InputError };

export type Validated = { ok: true; draft: GoalDraft } | { ok: false; errors: GoalErrors };

/** Checks what the sheet holds (research R5, FR-010); quantities parse as in 002. */
export function validateGoal(input: GoalInput, locale: NumberLocale): Validated {
  const errors: GoalErrors = {};
  const name = input.name.trim();
  if (name === '') errors.name = 'empty';
  else if ([...name].length > NAME_MAX) errors.name = 'long';

  if (!isAssetId(input.asset)) {
    errors.asset = 'unknown';
    return { ok: false, errors };
  }
  const asset = input.asset;
  const parsed = parseQuantity(input.target, assetById(asset).quantityDecimals, locale);
  if (!parsed.ok) errors.target = parsed.error;

  if (!parsed.ok || errors.name) return { ok: false, errors };
  return {
    ok: true,
    draft: { name, asset, target: parsed.value, targetMonth: input.targetMonth },
  };
}
