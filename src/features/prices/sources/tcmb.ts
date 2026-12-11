import { parseDot } from '@/shared/money/minor4';
import type { AssetId } from '../assets';
import { ParseError, type RawQuote, type SourceAdapter } from '../types';
import { istanbulToEpoch } from './istanbulTime';

const CODES: Record<string, AssetId> = { USD: 'USD', EUR: 'EUR', GBP: 'GBP' };

/** The bulletin is published around 15:30 Istanbul time on business days. */
const BULLETIN_HOUR = 15;
const BULLETIN_MINUTE = 30;

const tag = (block: string, name: string): string | null =>
  new RegExp(`<${name}>([^<]*)</${name}>`).exec(block)?.[1] ?? null;

export const tcmb: SourceAdapter = {
  id: 'tcmb',
  name: 'TCMB',
  website: 'https://www.tcmb.gov.tr',
  assets: Object.values(CODES),
  urls: ['https://www.tcmb.gov.tr/kurlar/today.xml'],
  parse([body = '']) {
    const date = /<Tarih_Date[^>]*Tarih="(\d{2})\.(\d{2})\.(\d{4})"/.exec(body);
    if (!date) throw new ParseError('tcmb: no bulletin date');
    const sourceTime = istanbulToEpoch(
      +date[3]!,
      +date[2]!,
      +date[1]!,
      BULLETIN_HOUR,
      BULLETIN_MINUTE,
    );
    const quotes: RawQuote[] = [];
    for (const match of body.matchAll(
      /<Currency [^>]*Kod="([A-Z]{3})"[^>]*>([\s\S]*?)<\/Currency>/g,
    )) {
      const asset = CODES[match[1] ?? ''];
      const block = match[2] ?? '';
      if (!asset || tag(block, 'Unit') !== '1') continue;
      const bid = parseDot(tag(block, 'ForexBuying') ?? '');
      const ask = parseDot(tag(block, 'ForexSelling') ?? '');
      if (bid === null || ask === null) continue;
      quotes.push({ asset, bid, ask, sourceTime });
    }
    return quotes;
  },
};
