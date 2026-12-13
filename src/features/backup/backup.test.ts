import { translate } from '@/shared/i18n';
import { fileName, isDate, parse, serialize, type Backup } from './format';
import { errorText } from './text';

const backup: Backup = {
  exportedAt: '2026-12-12T09:30:00.000Z',
  settings: { yardstick: 'GOLD_GRAM', language: 'system' },
  transactions: [
    {
      id: 1,
      asset: 'GOLD_QUARTER',
      side: 'buy',
      date: '2021-12-12',
      quantity: 3,
      unitPrice: 17_500_000,
      note: 'düğün',
      createdAt: 1_700_000_000_000,
    },
    {
      id: 2,
      asset: 'GOLD_QUARTER',
      side: 'sell',
      date: '2024-03-01',
      quantity: 1,
      unitPrice: 40_000_000,
      note: null,
      createdAt: 1_700_000_000_001,
    },
  ],
  goals: [
    {
      id: 4,
      name: 'Ev',
      asset: 'GOLD_QUARTER',
      target: 20,
      targetMonth: '2027-06',
      createdAt: 1_700_000_000_002,
    },
  ],
  dailyRecords: [{ date: '2026-12-11', asset: 'USD', bidPlusAsk: 860_000, source: 'truncgil' }],
};

const text = serialize(backup);
const edit = (change: (raw: Record<string, unknown>) => void) => {
  const raw = JSON.parse(text) as Record<string, unknown>;
  change(raw);
  return JSON.stringify(raw);
};
const firstTx = (raw: Record<string, unknown>) =>
  (raw.transactions as Record<string, unknown>[])[0] as Record<string, unknown>;

describe('export file (contracts/export.md)', () => {
  it('1: round-trips exactly', () => {
    expect(parse(text)).toEqual({ ok: true, backup });
  });
  it('2: names the format and version first', () => {
    expect(text.startsWith('{\n  "format": "mihenk-export",\n  "version": 1,')).toBe(true);
  });
  it('3: an empty app exports and reads back', () => {
    const empty = { ...backup, transactions: [], goals: [], dailyRecords: [] };
    expect(parse(serialize(empty))).toEqual({ ok: true, backup: empty });
  });
  it('3b: a file exported as Limon still reads (DECISIONS D14)', () => {
    expect(parse(edit((r) => (r.format = 'limon-export')))).toEqual({ ok: true, backup });
  });
  it('4: file name carries the date', () => {
    expect(fileName('2026-12-12')).toBe('mihenk-2026-12-12.json');
  });
});

describe('refusals (contracts/export.md)', () => {
  it('5: not JSON', () => {
    expect(parse('hello')).toEqual({ ok: false, error: { code: 'notJson' } });
  });
  it('6: JSON but not ours', () => {
    expect(parse('{"a":1}')).toEqual({ ok: false, error: { code: 'notOurs' } });
    expect(parse('[]')).toEqual({ ok: false, error: { code: 'notOurs' } });
  });
  it('7: a newer version', () => {
    expect(parse(edit((r) => (r.version = 2)))).toEqual({ ok: false, error: { code: 'newer' } });
  });
  it('8: an unknown asset names its place', () => {
    expect(parse(edit((r) => (firstTx(r).asset = 'BTC')))).toEqual({
      ok: false,
      error: { code: 'invalid', list: 'transactions', at: 1 },
    });
  });
  it('9: fractional, negative or float money', () => {
    for (const bad of [17_500_050, -100, 1.5, '17500000']) {
      expect(parse(edit((r) => (firstTx(r).unitPrice = bad))).ok).toBe(false);
    }
  });
  it('10: a sale larger than the holding on its date', () => {
    expect(parse(edit((r) => (firstTx(r).quantity = 0)))).toMatchObject({ ok: false });
    const oversold = edit((r) => {
      const sale = (r.transactions as Record<string, unknown>[])[1] as Record<string, unknown>;
      sale.quantity = 4;
    });
    expect(parse(oversold)).toEqual({
      ok: false,
      error: { code: 'sale', asset: 'GOLD_QUARTER', date: '2024-03-01' },
    });
  });
  it('11: duplicate ids and day records', () => {
    const dupTx = edit((r) => {
      const txs = r.transactions as Record<string, unknown>[];
      (txs[1] as Record<string, unknown>).id = 1;
    });
    expect(parse(dupTx)).toEqual({
      ok: false,
      error: { code: 'invalid', list: 'transactions', at: 2 },
    });
    const dupRec = edit((r) =>
      (r.dailyRecords as unknown[]).push((r.dailyRecords as unknown[])[0]),
    );
    expect(parse(dupRec)).toEqual({
      ok: false,
      error: { code: 'invalid', list: 'dailyRecords', at: 2 },
    });
  });
  it('12: bad goals and settings', () => {
    const longName = edit(
      (r) => ((r.goals as Record<string, unknown>[])[0]!.name = 'x'.repeat(61)),
    );
    expect(parse(longName)).toEqual({
      ok: false,
      error: { code: 'invalid', list: 'goals', at: 1 },
    });
    const month = edit((r) => ((r.goals as Record<string, unknown>[])[0]!.targetMonth = '2027-13'));
    expect(parse(month).ok).toBe(false);
    const unit = edit((r) => ((r.settings as Record<string, unknown>).yardstick = 'BTC'));
    expect(parse(unit)).toEqual({ ok: false, error: { code: 'invalid', list: 'settings', at: 0 } });
  });
  it('13: impossible dates', () => {
    expect(isDate('2026-02-29')).toBe(false);
    expect(isDate('2024-02-29')).toBe(true);
    expect(isDate('2026-1-01')).toBe(false);
  });
});

describe('error text', () => {
  const t = (locale: 'tr' | 'en') => ({
    locale,
    t: (key: Parameters<typeof translate>[1], p?: Record<string, string | number>) =>
      translate(locale, key, p),
  });
  it('14: says where the problem is, in both languages', () => {
    const error = { code: 'invalid', list: 'transactions', at: 3 } as const;
    expect(errorText(error, t('tr'))).toBe('Dosyadaki 3. işlem okunamadı. Hiçbir şey değişmedi.');
    expect(errorText(error, t('en'))).toBe(
      'Transaction 3 in the file could not be read. Nothing changed.',
    );
  });
  it('15: names the asset and date of a broken sale', () => {
    const error = { code: 'sale', asset: 'GOLD_QUARTER', date: '2024-03-01' } as const;
    expect(errorText(error, t('tr'))).toBe(
      'Dosyada 01.03.2024 tarihli Çeyrek altın satışı, o gün eldekinden fazla. Hiçbir şey değişmedi.',
    );
  });
});
