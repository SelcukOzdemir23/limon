import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { DateField } from '@/shared/components/DateField';
import { Field } from '@/shared/components/Field';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n, type MessageKey } from '@/shared/i18n';
import { space, touchTarget } from '@/shared/theme/tokens';
import { ASSETS, assetById, type AssetId } from '@/features/prices/assets';
import { toInputText, type InputError } from '@/features/ledger/input';
import { NAME_MAX, validateGoal, type GoalErrors } from '../progress';
import { useGoals } from '../store';
import { monthText } from '../text';
import type { Goal } from '../types';

export type GoalSheetMode = { kind: 'add' } | { kind: 'edit'; goal: Goal };

const pad = (n: number) => String(n).padStart(2, '0');
const toMonth = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const fromMonth = (m: string) => {
  const [y, mo] = m.split('-').map(Number);
  return new Date(y ?? 2000, (mo ?? 1) - 1, 1);
};

/** The unit a target is typed in: "çeyrek", "gr", "EUR" (research R3). */
function unitLabel({ t }: I18n, asset: AssetId): string {
  const a = assetById(asset);
  if (a.unit === 'gram') return t('unit.gram', { n: '' }).trim();
  if (a.unit === 'currency') return asset;
  return t(`goal.noun.${asset}.other` as MessageKey);
}

function targetError(t: I18n['t'], error: InputError, decimals: number): string {
  if (error === 'tooManyDecimals') {
    return decimals === 0 ? t('input.wholeOnly') : t('input.tooManyDecimals', { n: decimals });
  }
  return t(`input.${error}`);
}

/** Add or edit a goal (research R5); delete hands over to the screen's undo (R4). */
export function GoalSheet({ mode, onClose }: { mode: GoalSheetMode | null; onClose: () => void }) {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const editing = mode?.kind === 'edit' ? mode.goal : null;

  const [name, setName] = useState('');
  const [asset, setAsset] = useState<AssetId>('GOLD_QUARTER');
  const [target, setTarget] = useState('');
  const [month, setMonth] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);

  // Reset whenever the sheet opens.
  useEffect(() => {
    if (!mode) return;
    const g = mode.kind === 'edit' ? mode.goal : null;
    const a = g?.asset ?? 'GOLD_QUARTER';
    setName(g?.name ?? '');
    setAsset(a);
    setTarget(g ? toInputText(g.target, assetById(a).quantityDecimals, locale) : '');
    setMonth(g?.targetMonth ?? null);
    setSubmitted(false);
    // Only on opening.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const result = validateGoal({ name, asset, target, targetMonth: month }, locale);
  const errors: GoalErrors = submitted && !result.ok ? result.errors : {};
  const decimals = assetById(asset).quantityDecimals;
  const monthLabel = month ? monthText(i18n, month) : t('goal.monthNone');

  async function save() {
    setSubmitted(true);
    if (!result.ok || busy) return;
    setBusy(true);
    try {
      await useGoals.getState().save({ ...result.draft, id: editing?.id });
      onClose();
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!editing || busy) return;
    setBusy(true);
    try {
      await useGoals.getState().remove(editing.id);
      onClose();
    } finally {
      setBusy(false);
    }
  }

  const footer = (
    <View style={styles.footer}>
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
      title={t(editing ? 'goal.editTitle' : 'goal.addTitle')}
      closeLabel={t('sheet.close')}
      onClose={onClose}
      footer={footer}
    >
      <Field
        label={t('goal.name')}
        value={name}
        onChangeText={setName}
        maxLength={NAME_MAX + 10}
        error={
          errors.name === 'empty'
            ? t('input.empty')
            : errors.name === 'long'
              ? t('goal.nameLong')
              : null
        }
      />
      <View style={styles.group}>
        <Text variant="label" color="inkDim">
          {t('goal.asset')}
        </Text>
        <SegmentedControl
          wrap
          label={t('goal.asset')}
          value={asset}
          onChange={setAsset}
          options={ASSETS.map((a) => ({ value: a.id, label: t(a.nameKey) }))}
        />
      </View>
      <Field
        label={t('goal.targetIn', { unit: unitLabel(i18n, asset) })}
        value={target}
        onChangeText={setTarget}
        keyboardType={decimals === 0 ? 'number-pad' : 'decimal-pad'}
        tabular
        error={errors.target ? targetError(t, errors.target, decimals) : null}
      />
      <View style={styles.group}>
        <DateField
          label={t('goal.monthField')}
          value={month ? fromMonth(month) : new Date()}
          text={monthLabel}
          min={month && month < toMonth(new Date()) ? undefined : new Date()}
          onChange={(d) => setMonth(toMonth(d))}
          accessibilityLabel={t('goal.monthA11y', { month: monthLabel })}
        />
        {month ? (
          <Pressable onPress={() => setMonth(null)} accessibilityRole="button" style={styles.link}>
            <Text variant="label">{t('goal.monthRemove')}</Text>
          </Pressable>
        ) : null}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  group: { gap: space[2] },
  footer: { gap: space[3] },
  secondary: { flexDirection: 'row', gap: space[3] },
  grow: { flex: 1 },
  link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
});
