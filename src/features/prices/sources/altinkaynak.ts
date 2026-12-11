import { parseTurkish } from '@/shared/money/minor4';
import type { AssetId } from '../assets';
import { ParseError, type RawQuote, type SourceAdapter } from '../types';
import { parseTurkishDate } from './istanbulTime';

const CODES: Record<string, AssetId> = {
  USD: 'USD',
  EUR: 'EUR',
  GBP: 'GBP',
  GA: 'GOLD_GRAM',
  C: 'GOLD_QUARTER',
  Y: 'GOLD_HALF',
  T: 'GOLD_FULL',
  PA: 'GOLD_REPUBLIC',
};

function rows(body: string | undefined): unknown[] {
  let data: unknown;
  try {
    data = JSON.parse(body ?? '');
  } catch {
    throw new ParseError('altinkaynak: not JSON');
  }
  if (!Array.isArray(data)) throw new ParseError('altinkaynak: not a list');
  return data;
}

export const altinkaynak: SourceAdapter = {
  id: 'altinkaynak',
  name: 'Altınkaynak',
  website: 'https://www.altinkaynak.com',
  assets: Object.values(CODES),
  urls: [
    'https://static.altinkaynak.com/public/Gold',
    'https://static.altinkaynak.com/public/Currency',
  ],
  parse(bodies) {
    const quotes: RawQuote[] = [];
    for (const row of bodies.flatMap(rows)) {
      if (typeof row !== 'object' || row === null) continue;
      const { Kod, Alis, Satis, GuncellenmeZamani } = row as Record<string, unknown>;
      const asset = typeof Kod === 'string' ? CODES[Kod] : undefined;
      if (!asset || typeof Alis !== 'string' || typeof Satis !== 'string') continue;
      const bid = parseTurkish(Alis);
      const ask = parseTurkish(Satis);
      if (bid === null || ask === null) continue;
      quotes.push({ asset, bid, ask, sourceTime: parseTurkishDate(GuncellenmeZamani) });
    }
    return quotes;
  },
};
