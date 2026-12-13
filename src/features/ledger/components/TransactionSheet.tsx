import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { Field } from '@/shared/components/Field';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n } from '@/shared/i18n';
import { radius, space, touchTarget } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { useKeyboardVisible } from '@/shared/useKeyboardVisible';
import { assetById, type AssetId } from '@/features/prices/assets';
import { AssetChips } from '@/features/prices/components/AssetChips';
import { sourceById } from '@/features/prices/sources';
import { usePrices } from '@/features/prices/store';
import { pastPrice } from '@/features/yardstick/pastPrice';
import { useYardstick } from '@/features/yardstick/store';
import { formatMoney, toIsoDate } from '../format';
import { frac } from '../fraction';
import { parsePrice, parseQuantity, toInputText, type InputError, type Parsed } from '../input';
import { heldOn, useLedger, type Refusal } from '../store';
import type { Side, Transaction } from '../types';
import { DateChips } from './DateChips';
import { monthText, quantityText, refusalText } from './text';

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

/**
 * DESIGN.md transaction sheet, one screen (008 US1): side, asset chips, quantity with
 * its unit, date chips, price, the past-price offer row, a folded note, and a footer
 * that keeps the total above Kaydet.
 */
export function TransactionSheet({
  mode,
  onClose,
}: {
  mode: SheetMode | null;
  onClose: () => void;
}) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const { c } = useTheme();
  const keyboard = useKeyboardVisible();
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
  const [noteOpen, setNoteOpen] = useState(false);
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
    setNoteOpen(!!tx?.note);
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

  // Prices may arrive after the sheet opened (first start, slow network): until the user
  // types a price, an empty or untouched field takes today's quote when it comes.
  useEffect(() => {
    // No price for this asset yet: ask for one now rather than at the next start.
    if (mode && !quote) void usePrices.getState().refresh();
  }, [mode, asset, quote]);
  useEffect(() => {
    if (!mode || editing || priceTyped) return;
    follow(asset, side);
    // `follow` reads the latest state; only a new quote should trigger this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote]);

  const decimals = assetById(asset).quantityDecimals;
  const unitWord = t(
    assetById(asset).unit === 'gram'
      ? 'sheet.unitGram'
      : assetById(asset).unit === 'coin'
        ? 'sheet.unitCoin'
        : 'sheet.unitCurrency',
    { code: asset },
  );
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

  const refusalLine = refusal
    ? refusalText(
        i18n,
        refusal.refusal,
        refusal.kind === 'save' && side === 'sell' && refusal.refusal.asset === asset
          ? 'refusal.sell'
          : 'refusal.change',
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

  const totalText = (
    <Text variant="figureM" numberOfLines={1} adjustsFontSizeToFit style={styles.shrink}>
      {total ?? '—'}
    </Text>
  );
  const saveButton = (
    <Button
      label={t('sheet.save')}
      onPress={() => void save()}
      disabled={busy}
      style={styles.primary}
    />
  );
  // With the keyboard up, one row: the total and Kaydet, so the fields keep their room.
  const footer = keyboard ? (
    <View style={styles.footer}>
      {refusalLine ? (
        <Text color="loss" accessibilityLiveRegion="assertive">
          {refusalLine}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <View style={styles.compactTotal} accessibilityLiveRegion="polite">
          <Text variant="caption" color="inkDim">
            {t('sheet.totalLabel')}
          </Text>
          {totalText}
        </View>
        {saveButton}
      </View>
    </View>
  ) : (
    <View style={styles.footer}>
      {refusalLine ? (
        <Text color="loss" accessibilityLiveRegion="assertive">
          {refusalLine}
        </Text>
      ) : null}
      <View style={styles.totalRow} accessibilityLiveRegion="polite">
        <Text variant="label" color="inkDim">
          {t('sheet.totalLabel')}
        </Text>
        {totalText}
      </View>
      <View style={styles.actions}>
        {editing ? (
          <Button
            label={t('sheet.delete')}
            variant="destructive"
            onPress={() => void remove()}
            disabled={busy}
            style={styles.grow}
          />
        ) : (
          <Button label={t('sheet.close')} variant="tonal" onPress={onClose} style={styles.grow} />
        )}
        {saveButton}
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
      <AssetChips
        label={t('sheet.asset')}
        value={asset}
        onChange={(a) => {
          setAsset(a);
          follow(a, side);
          setRefusal(null);
        }}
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
        large
        suffix={unitWord}
        placeholder="0"
        error={quantityError}
        hint={held !== null ? t('sheet.held', { quantity: quantityText(i18n, asset, held) }) : null}
      />
      <DateChips
        value={date}
        onChange={(d) => {
          setDate(d);
          setRefusal(null);
        }}
        error={future ? t('input.future') : null}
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
        suffix="₺"
        error={priceError}
        hint={offer ? null : priceHint}
      />
      {offer && offerText ? (
        <Pressable
          onPress={() => {
            setPrice(toInputText(offer.minor4 / 100, 2, locale));
            setPriceTyped(true);
            setRefusal(null);
          }}
          accessibilityRole="button"
          accessibilityLabel={`${offerText} ${t('sheet.pastUse')}`}
          style={({ pressed }) => [
            styles.offer,
            { backgroundColor: c.tint },
            pressed && styles.pressed,
          ]}
        >
          <Text variant="caption" style={styles.shrink}>
            {offerText}
          </Text>
          <Text variant="label" style={styles.underline}>
            {t('sheet.pastUse')}
          </Text>
        </Pressable>
      ) : null}
      {noteOpen ? (
        <Field
          label={t('sheet.note')}
          value={note}
          onChangeText={setNote}
          maxLength={NOTE_MAX}
          autoFocus={!editing?.note}
        />
      ) : (
        <Pressable
          onPress={() => setNoteOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t('sheet.addNoteA11y')}
          style={styles.noteLink}
        >
          <Text variant="label" style={styles.underline}>
            {t('sheet.addNote')}
          </Text>
        </Pressable>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  footer: { gap: space[3] },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: space[3],
  },
  actions: { flexDirection: 'row', alignItems: 'center', gap: space[3] },
  compactTotal: { flex: 1 },
  grow: { flex: 1 },
  primary: { flex: 2 },
  shrink: { flexShrink: 1 },
  offer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[3],
    minHeight: touchTarget,
    paddingHorizontal: space[4],
    paddingVertical: space[2],
    borderRadius: radius.input,
    marginTop: -space[3],
  },
  underline: { textDecorationLine: 'underline' },
  noteLink: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
  pressed: { transform: [{ scale: 0.97 }] },
});
