import { assetById } from '@/features/prices/assets';
import { formatDate } from '@/features/ledger/format';
import type { I18n } from '@/shared/i18n';
import type { ImportError } from './format';

/** Plain words for a refused file (spec FR-006); every one ends in "nothing changed". */
export function errorText(error: ImportError, { t, locale }: Pick<I18n, 't' | 'locale'>): string {
  switch (error.code) {
    case 'notJson':
    case 'notLimon':
      return t('backup.errorNotLimon');
    case 'newer':
      return t('backup.errorNewer');
    case 'sale':
      return t('backup.errorSale', {
        asset: t(assetById(error.asset).nameKey),
        date: formatDate(error.date, locale),
      });
    case 'invalid':
      return error.list === 'settings' || error.at === 0
        ? t('backup.errorList')
        : t(`backup.errorAt.${error.list}`, { n: error.at });
  }
}

/** "412 işlem, 3 hedef" — what a file or the phone holds. */
export function countsText(
  transactions: number,
  goals: number,
  { t }: Pick<I18n, 't' | 'locale'>,
): string {
  return t('backup.counts', {
    transactions: t(transactions === 1 ? 'backup.tx.one' : 'backup.tx.other', { n: transactions }),
    goals: t(goals === 1 ? 'backup.goal.one' : 'backup.goal.other', { n: goals }),
  });
}
