import { frankfurter } from './frankfurter';
import { goldMonthly } from './goldMonthly';

/**
 * History sources, part of the source registry (constitution I): the only other
 * addresses the app may contact, each a fixed URL that says nothing about the user.
 */
export const HISTORY_SOURCES = [frankfurter, goldMonthly] as const;

export { frankfurter, goldMonthly };
export type { Coverage, FxDay, GoldMonth, HistorySource, HistorySourceId } from './types';
