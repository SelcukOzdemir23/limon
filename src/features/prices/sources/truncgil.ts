import { parseJsonNumber } from '@/shared/money/minor4';
import type { AssetId } from '../assets';
import { ParseError, type RawQuote, type SourceAdapter } from '../types';
import { parseIsoLike } from './istanbulTime';

const CODES: Record<string, AssetId> = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  GRA: 'GOLD_GRAM',
  CEYREKALTIN: 'GOLD_QUARTER',
  YARIMALTIN: 'GOLD_HALF',
  TAMALTIN: 'GOLD_FULL',
  CUMHURIYETALTINI: 'GOLD_REPUBLIC',
};

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export const truncgil: SourceAdapter = {
  id: 'truncgil',
  name: 'Truncgil',
  website: 'https://finans.truncgil.com',
  assets: Object.values(CODES),
  urls: ['https://finans.truncgil.com/v4/today.json'],
  parse([body]) {
    let data: unknown;
    try {
      data = JSON.parse(body ?? '');
    } catch {
      throw new ParseError('truncgil: not JSON');
    }
    if (!isRecord(data)) throw new ParseError('truncgil: not an object');
    const sourceTime = parseIsoLike(data.Update_Date);
    const quotes: RawQuote[] = [];
    for (const [code, asset] of Object.entries(CODES)) {
      const row = data[code];
      if (!isRecord(row)) continue;
      const bid = parseJsonNumber(row.Buying);
      const ask = parseJsonNumber(row.Selling);
      if (bid === null || ask === null) continue;
      quotes.push({ asset, bid, ask, sourceTime });
    }
    return quotes;
  },
};
