import { groupSmall, squarify, type Tile } from './treemap';

const items = (ws: number[]) => ws.map((weight, i) => ({ id: `a${i}`, weight }));
const overlap = (a: Tile, b: Tile) =>
  a.x + 1e-6 < b.x + b.w &&
  b.x + 1e-6 < a.x + a.w &&
  a.y + 1e-6 < b.y + b.h &&
  b.y + 1e-6 < a.y + a.h;

// 008 contracts/treemap.md
describe('squarify', () => {
  it('1: nothing to draw', () => {
    expect(squarify([], 300, 400)).toEqual([]);
  });

  it('2: one item fills the map', () => {
    expect(squarify(items([5]), 300, 400)).toEqual([
      { id: 'a0', x: 0, y: 0, w: 300, h: 400, share: 1, compact: false },
    ]);
  });

  it('3: areas proportional, inside, no overlap', () => {
    const ws = [6, 6, 4, 3, 2, 2, 1];
    const tiles = squarify(items(ws), 600, 400);
    expect(tiles).toHaveLength(7);
    const sum = tiles.reduce((a, t) => a + t.w * t.h, 0);
    expect(Math.abs(sum - 240000)).toBeLessThanOrEqual(1);
    for (const t of tiles) {
      const expected = (ws[Number(t.id.slice(1))]! / 24) * 240000;
      expect(Math.abs(t.w * t.h - expected) / expected).toBeLessThan(0.01);
      expect(t.x).toBeGreaterThanOrEqual(-1e-6);
      expect(t.y).toBeGreaterThanOrEqual(-1e-6);
      expect(t.x + t.w).toBeLessThanOrEqual(600 + 1e-6);
      expect(t.y + t.h).toBeLessThanOrEqual(400 + 1e-6);
    }
    for (let i = 0; i < tiles.length; i++)
      for (let j = i + 1; j < tiles.length; j++) expect(overlap(tiles[i]!, tiles[j]!)).toBe(false);
  });

  it('4: input order does not matter', () => {
    const a = squarify(items([6, 6, 4, 3, 2, 2, 1]), 600, 400);
    const shuffled = items([6, 6, 4, 3, 2, 2, 1]).reverse();
    expect(squarify(shuffled, 600, 400)).toEqual(a);
  });

  it('5: tiles stay close to square', () => {
    for (const t of squarify(items([50, 30, 20]), 360, 480))
      expect(Math.max(t.w / t.h, t.h / t.w)).toBeLessThanOrEqual(3);
  });

  it('6: narrow tiles are compact', () => {
    const tiles = squarify(items([96, 4]), 1000, 100);
    expect(tiles.find((t) => t.id === 'a1')!.compact).toBe(true);
    expect(tiles.find((t) => t.id === 'a0')!.compact).toBe(false);
  });

  it('10: zero and negative weights are ignored', () => {
    expect(squarify(items([3, 0, -1]), 100, 100).map((t) => t.id)).toEqual(['a0']);
  });
});

describe('groupSmall', () => {
  it('7: four or fewer are never grouped', () => {
    expect(groupSmall(items([60, 30, 9, 1])).other).toEqual([]);
  });

  it('8: under 5% join Diğer', () => {
    const g = groupSmall(items([40, 30, 20, 6, 3, 1]));
    expect(g.other).toEqual(['a4', 'a5']);
    expect(g.otherWeight).toBe(4);
    expect(g.drawn).toHaveLength(4);
  });

  it('9: at least two stay drawn', () => {
    const g = groupSmall(items([96, 1, 1, 1, 1]));
    expect(g.drawn.map((i) => i.id)).toEqual(['a0', 'a1']);
    expect(g.other).toHaveLength(3);
  });
});
