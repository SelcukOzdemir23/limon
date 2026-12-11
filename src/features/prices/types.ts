import type { Minor4 } from '@/shared/money/minor4';
import type { AssetId } from './assets';

export type SourceId = 'truncgil' | 'altinkaynak' | 'tcmb';

export type ErrorKind = 'network' | 'timeout' | 'http' | 'parse' | 'invalid';

/** What an adapter reads from a source (contracts/source-adapter.md). */
export type RawQuote = {
  asset: AssetId;
  bid: Minor4;
  ask: Minor4;
  sourceTime: number | null;
};

/** A validated quote as cached (data-model.md Quote). */
export type Quote = RawQuote & {
  source: SourceId;
  fetchedAt: number;
};

export type SourceStatus = {
  source: SourceId;
  lastSuccessAt: number | null;
  lastErrorAt: number | null;
  lastError: ErrorKind | null;
};

export type SourceAdapter = {
  id: SourceId;
  name: string;
  website: string;
  assets: readonly AssetId[];
  urls: readonly string[];
  /** Pure; throws ParseError when the shape is wrong. Returns only assets it found. */
  parse(bodies: readonly string[]): RawQuote[];
};

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ParseError';
  }
}
