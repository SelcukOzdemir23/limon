import { useMemo } from 'react';
import { useHoldings, useLedger } from '@/features/ledger/store';
import type { AssetId } from '@/features/prices/assets';
import { useYardstick } from '@/features/yardstick/store';
import bundled from './cpi.json';
import { readIndex, type IndexFile, type PriceIndex } from './priceIndex';
import { realHolding, realTotal, type RealReturn } from './real';

/** The bundled index, read once; null if the file is malformed (nothing is shown). */
export const PRICE_INDEX: PriceIndex | null = readIndex(bundled as IndexFile);

/** The whole savings against inflation; only in lira (spec FR-005). */
export function useRealTotal(): RealReturn | null {
  const unit = useYardstick((s) => s.unit);
  const holdings = useHoldings();
  const txs = useLedger((s) => s.transactions);
  return useMemo(
    () => (unit === 'TRY' && PRICE_INDEX ? realTotal(holdings, txs, PRICE_INDEX) : null),
    [unit, holdings, txs],
  );
}

/** One asset against inflation; only in lira (spec US3). */
export function useRealHolding(asset: AssetId): RealReturn | null {
  const unit = useYardstick((s) => s.unit);
  const holdings = useHoldings();
  const txs = useLedger((s) => s.transactions);
  return useMemo(() => {
    const h = holdings.find((x) => x.asset === asset);
    return unit === 'TRY' && PRICE_INDEX && h ? realHolding(h, txs, PRICE_INDEX) : null;
  }, [unit, holdings, txs, asset]);
}
