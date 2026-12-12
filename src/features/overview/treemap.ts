/**
 * Pay haritası layout (008 contracts/treemap.md): the squarified treemap of Bruls,
 * Huizing and van Wijk (2000) over plain numbers. Exact money stays in Fractions; the
 * weights here only decide where tiles go.
 */
import { map } from '@/shared/theme/tokens';

export type MapItem<Id extends string = string> = { id: Id; weight: number };

export type Tile<Id extends string = string> = {
  id: Id;
  x: number;
  y: number;
  w: number;
  h: number;
  /** weight / total, 0..1 */
  share: number;
  /** Too small for name and value: shows its share only (DESIGN.md `map.minSide`). */
  compact: boolean;
};

export type MapGroups<Id extends string = string> = {
  drawn: MapItem<Id>[];
  other: Id[];
  otherWeight: number;
};

const valid = <Id extends string>(items: MapItem<Id>[]) =>
  items
    .filter((i) => Number.isFinite(i.weight) && i.weight > 0)
    .sort((a, b) => b.weight - a.weight || (a.id < b.id ? -1 : 1));

/** The worst aspect ratio of a row of areas laid along a side of length `side`. */
function worst(row: number[], side: number): number {
  const sum = row.reduce((a, b) => a + b, 0);
  const max = Math.max(...row);
  const min = Math.min(...row);
  const s2 = side * side;
  const sum2 = sum * sum;
  return Math.max((s2 * max) / sum2, sum2 / (s2 * min));
}

export function squarify<Id extends string>(
  items: MapItem<Id>[],
  width: number,
  height: number,
): Tile<Id>[] {
  const sorted = valid(items);
  const total = sorted.reduce((a, i) => a + i.weight, 0);
  if (sorted.length === 0 || width <= 0 || height <= 0) return [];
  const scale = (width * height) / total;
  const areas = sorted.map((i) => i.weight * scale);
  const tiles: Tile<Id>[] = [];

  let x = 0;
  let y = 0;
  let w = width;
  let h = height;
  let start = 0;

  while (start < areas.length) {
    const side = Math.min(w, h);
    let end = start + 1;
    while (
      end < areas.length &&
      worst(areas.slice(start, end + 1), side) <= worst(areas.slice(start, end), side)
    )
      end++;

    const row = areas.slice(start, end);
    const rowArea = row.reduce((a, b) => a + b, 0);
    const last = end === areas.length;
    if (w >= h) {
      // Column on the left, tiles stacked top to bottom.
      const colW = last ? w : rowArea / h;
      let ty = y;
      row.forEach((a, k) => {
        const th = k === row.length - 1 ? y + h - ty : a / colW;
        tiles.push(tile(sorted[start + k]!, x, ty, colW, th, total));
        ty += th;
      });
      x += colW;
      w -= colW;
    } else {
      // Row at the top, tiles left to right.
      const rowH = last ? h : rowArea / w;
      let tx = x;
      row.forEach((a, k) => {
        const tw = k === row.length - 1 ? x + w - tx : a / rowH;
        tiles.push(tile(sorted[start + k]!, tx, y, tw, rowH, total));
        tx += tw;
      });
      y += rowH;
      h -= rowH;
    }
    start = end;
  }
  return tiles;
}

function tile<Id extends string>(
  item: MapItem<Id>,
  x: number,
  y: number,
  w: number,
  h: number,
  total: number,
): Tile<Id> {
  return {
    id: item.id,
    x,
    y,
    w,
    h,
    share: item.weight / total,
    compact: w < map.minSide || h < map.minSide,
  };
}

/**
 * With more than four holdings, those under `map.minShare` of the total go into one
 * "Diğer" strip; at least two stay drawn.
 */
export function groupSmall<Id extends string>(items: MapItem<Id>[]): MapGroups<Id> {
  const sorted = valid(items);
  const none = { drawn: sorted, other: [], otherWeight: 0 };
  if (sorted.length <= 4) return none;
  const total = sorted.reduce((a, i) => a + i.weight, 0);
  let keep = sorted.findIndex((i) => i.weight / total < map.minShare);
  if (keep === -1) return none;
  keep = Math.max(keep, 2);
  const small = sorted.slice(keep);
  if (small.length === 0) return none;
  return {
    drawn: sorted.slice(0, keep),
    other: small.map((i) => i.id),
    otherWeight: small.reduce((a, i) => a + i.weight, 0),
  };
}
