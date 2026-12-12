import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { DateField } from '@/shared/components/DateField';
import { Field } from '@/shared/components/Field';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { ASSETS, assetById, type AssetId } from '@/features/prices/assets';
import { sourceById } from '@/features/prices/sources';
import { usePrices } from '@/features/prices/store';
import { pastPrice } from '@/features/yardstick/pastPrice';
import { useYardstick } from '@/features/yardstick/store';
import { formatDate, formatMoney, fromIsoDate, toIsoDate } from '../format';
import { frac } from '../fraction';
import { parsePrice, parseQuantity, toInputText, type InputError, type Parsed } from '../input';
import { heldOn, useLedger, type Refusal } from '../store';
import type { Side, Transaction } from '../types';
import { monthText, quantityText } from './text';

export type SheetMode = { kind: 'add'; asset?: AssetId } | { kind: 'edit'; tx: Transaction };

const NOTE_MAX = 200; // data-model.md Transaction.note

/** A quote rounded half up to whole kuruş, as typed text in the locale (FR-005). */
function prefill(minor4: number, locale: I18n['locale']): string {
  return toInputText(Math.round(minor4 / 100), 2, locale);
}

function inputError(t: I18n['t'], error: InputError, decimals: number): string {
  if (error === 'tooManyDecimals') {
    return decimals === 0 ? t('input.wholeOnly') : t('input.tooManyDecimals', { n: decimals });
  }
  return t(`input.${error}`);
}

/** DESIGN.md transaction sheet: add or edit a buy or a sale (US1–US4). */
export function TransactionSheet({
  mode,
  onClose,
}: {
  mode: SheetMode | null;
  onClose: () => void;
}) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const quotes = usePrices((s) => s.quotes);
  const transactions = useLedger((s) => s.transactions);
  const editing = mode?.kind === 'edit' ? mode.tx : null;

  const [side, setSide] = useState<Side>('buy');
  const [asset, setAsset] = useState<AssetId>('GOLD_GRAM');
  const [date, setDate] = useState(() => toIsoDate(new Date()));
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [priceTyped, setPriceTyped] = useState(false);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [refusal, setRefusal] = useState<{ refusal: Refusal; kind: 'save' | 'delete' } | null>(
    null,
  );
  const [busy, setBusy] = useState(false);

  // Reset whenever the sheet opens.
  useEffect(() => {
    if (!mode) return;
    const tx = mode.kind === 'edit' ? mode.tx : null;
    const a = tx?.asset ?? (mode.kind === 'add' ? mode.asset : undefined) ?? 'GOLD_GRAM';
    setSide(tx?.side ?? 'buy');
    setAsset(a);
    setDate(tx?.date ?? toIsoDate(new Date()));
    setQuantity(tx ? toInputText(tx.quantity, assetById(a).quantityDecimals, locale) : '');
    const q = quotes.get(a);
    setPrice(tx ? toInputText(tx.unitPrice / 100, 2, locale) : q ? prefill(q.ask, locale) : '');
    setPriceTyped(!!tx);
    setNote(tx?.note ?? '');
    setSubmitted(false);
    setRefusal(null);
    // Only on opening: later quote updates must not reset what the user is editing.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const quote = quotes.get(asset);

  /** Until the user types a price, it follows today's quote for the asset and side (FR-005). */
  function follow(nextAsset: AssetId, nextSide: Side) {
    if (priceTyped) return;
    const q = quotes.get(nextAsset);
    const minor4 = q ? (nextSide === 'buy' ? q.ask : q.bid) : null;
    setPrice(minor4 ? prefill(minor4, locale) : '');
  }

  const decimals = assetById(asset).quantityDecimals;
  const q: Parsed = parseQuantity(quantity, decimals, locale);
  const p: Parsed = parsePrice(price, locale);
  const today = toIsoDate(new Date());
  const future = date > today;
  const past = date < today;

  // A backdated entry needs that day's price: load history while the sheet shows one.
  const history = useYardstick((st) => st.history);
  useEffect(() => {
    if (mode && past) void useYardstick.getState().ensureHistory();
  }, [mode, past]);
  const offer = past ? pastPrice(history, asset, date) : null;
  const offerText = offer
    ? (() => {
        const price = formatMoney(frac(BigInt(offer.minor4)), locale);
        const b = offer.basis;
        if (b.kind === 'approximate')
          return t('sheet.pastMonthly', { month: monthText(i18n, b.month), price });
        if (b.kind === 'record')
          return t('sheet.pastRecord', { price, source: sourceById(b.source).name });
        return t('sheet.pastPublished', { price });
      })()
    : null;

  const total =
    q.ok && p.ok
      ? formatMoney(frac(BigInt(q.value) * BigInt(p.value), 10n ** BigInt(decimals)), locale)
      : null;
  const held = useMemo(
    () => (side === 'sell' ? heldOn(transactions, asset, date, editing?.id) : null),
    [side, transactions, asset, date, editing],
  );

  const priceHint =
    priceTyped || editing
      ? null
      : quote
        ? past
          ? t('sheet.priceToday', { source: sourceById(quote.source).name })
          : t(side === 'buy' ? 'sheet.priceBuy' : 'sheet.priceSell', {
              source: sourceById(quote.source).name,
            })
        : t('sheet.priceNone');

  const quantityError = submitted && !q.ok ? inputError(t, q.error, decimals) : null;
  const priceError = submitted && !p.ok ? inputError(t, p.error, 2) : null;

  const refusalText = refusal
    ? t(
        refusal.kind === 'save' && side === 'sell' && refusal.refusal.asset === asset
          ? 'refusal.sell'
          : 'refusal.change',
        {
          date: formatDate(refusal.refusal.date, locale),
          held: quantityText(i18n, refusal.refusal.asset, refusal.refusal.held),
          selling: quantityText(i18n, refusal.refusal.asset, refusal.refusal.selling),
        },
      )
    : null;

  async function save() {
    setSubmitted(true);
    setRefusal(null);
    if (!q.ok || !p.ok || future || busy) return;
    setBusy(true);
    try {
      const outcome = await useLedger.getState().save({
        id: editing?.id,
        asset,
        side,
        date,
        quantity: q.value,
        unitPrice: p.value,
        note: note.trim() ? note.trim().slice(0, NOTE_MAX) : null,
      });
      if (outcome.ok) onClose();
      else setRefusal({ refusal: outcome.refusal, kind: 'save' });
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!editing || busy) return;
    setBusy(true);
    try {
      const outcome = await useLedger.getState().remove(editing.id);
      if (outcome.ok) onClose();
      else setRefusal({ refusal: outcome.refusal, kind: 'delete' });
    } finally {
      setBusy(false);
    }
  }

  const footer = (
    <View style={styles.footer}>
      {refusalText ? (
        <Text color="loss" accessibilityLiveRegion="assertive">
          {refusalText}
        </Text>
      ) : null}
      <Button label={t('sheet.save')} onPress={() => void save()} disabled={busy} />
      <View style={styles.secondary}>
        <Button label={t('sheet.close')} variant="tonal" onPress={onClose} style={styles.grow} />
        {editing ? (
          <Button
            label={t('sheet.delete')}
            variant="destructive"
            onPress={() => void remove()}
            disabled={busy}
            style={styles.grow}
          />
        ) : null}
      </View>
    </View>
  );

  return (
    <BottomSheet
      visible={mode !== null}
      title={t(editing ? 'sheet.editTitle' : 'sheet.addTitle')}
      closeLabel={t('sheet.close')}
      onClose={onClose}
      footer={footer}
    >
      <SegmentedControl
        label={t('sheet.side')}
        value={side}
        onChange={(s) => {
          setSide(s);
          follow(asset, s);
          setRefusal(null);
        }}
        options={[
          { value: 'buy', label: t('side.buy') },
          { value: 'sell', label: t('side.sell') },
        ]}
      />
      <View style={styles.group}>
        <Text variant="label" color="inkDim">
          {t('sheet.asset')}
        </Text>
        <SegmentedControl
          wrap
          label={t('sheet.asset')}
          value={asset}
          onChange={(a) => {
            setAsset(a);
            follow(a, side);
            setRefusal(null);
          }}
          options={ASSETS.map((a) => ({ value: a.id, label: t(a.nameKey) }))}
        />
      </View>
      <DateField
        label={t('sheet.date')}
        value={fromIsoDate(date)}
        text={formatDate(date, locale)}
        max={new Date()}
        onChange={(d) => {
          setDate(toIsoDate(d));
          setRefusal(null);
        }}
        accessibilityLabel={t('sheet.dateA11y', { date: formatDate(date, locale) })}
        error={future ? t('input.future') : null}
      />
      <Field
        label={t('sheet.quantity')}
        value={quantity}
        onChangeText={(text) => {
          setQuantity(text);
          setRefusal(null);
        }}
        keyboardType={decimals === 0 ? 'number-pad' : 'decimal-pad'}
        tabular
        error={quantityError}
        hint={held !== null ? t('sheet.held', { quantity: quantityText(i18n, asset, held) }) : null}
      />
      <Field
        label={t('sheet.price')}
        value={price}
        onChangeText={(text) => {
          setPrice(text);
          setPriceTyped(true);
          setRefusal(null);
        }}
        keyboardType="decimal-pad"
        tabular
        error={priceError}
        hint={priceHint}
      />
      {offer && offerText ? (
        <View style={styles.offer}>
          <Text variant="caption" color="inkDim">
            {offerText}
          </Text>
          <Button
            label={t('sheet.pastUse')}
            variant="tonal"
            accessibilityLabel={`${t('sheet.pastUse')}: ${offerText}`}
            onPress={() => {
              setPrice(toInputText(offer.minor4 / 100, 2, locale));
              setPriceTyped(true);
              setRefusal(null);
            }}
            style={styles.use}
          />
        </View>
      ) : null}
      {total ? (
        <Text variant="figureM" accessibilityLiveRegion="polite">
          {t('sheet.total', { total })}
        </Text>
      ) : null}
      <Field label={t('sheet.note')} value={note} onChangeText={setNote} maxLength={NOTE_MAX} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[2] },
  footer: { gap: space[3] },
  secondary: { flexDirection: 'row', gap: space[3] },
  grow: { flex: 1 },
  offer: { gap: space[2], marginTop: -space[2] },
  use: { alignSelf: 'flex-start' },
});
