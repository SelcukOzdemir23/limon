/**
 * The only module allowed to use the network (constitution I, research R5; enforced by
 * ESLint). GET to fixed URLs, no cookies, nothing about the user. The one header,
 * `Cache-Control: no-cache`, keeps Android's HTTP cache from answering offline with an
 * old body that would then be shown as just fetched (constitution II).
 */
import type { ErrorKind } from './types';

const TIMEOUT_MS = 8_000;

export class FetchError extends Error {
  constructor(readonly kind: Extract<ErrorKind, 'network' | 'timeout' | 'http'>) {
    super(kind);
    this.name = 'FetchError';
  }
}

export type FetchText = (url: string) => Promise<string>;

export const fetchText: FetchText = async (url) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      method: 'GET',
      credentials: 'omit',
      headers: { 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });
    if (!response.ok) throw new FetchError('http');
    return await response.text();
  } catch (error) {
    if (error instanceof FetchError) throw error;
    throw new FetchError(controller.signal.aborted ? 'timeout' : 'network');
  } finally {
    clearTimeout(timer);
  }
};
