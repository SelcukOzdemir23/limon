import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { Button } from '@/shared/components/Button';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n } from '@/shared/i18n';
import { space } from '@/shared/theme/tokens';
import { formatDate, toIsoDate } from '@/features/ledger/format';
import { useLedger } from '@/features/ledger/store';
import { useGoals } from '@/features/goals/store';
import { applyImport, exportData, pickImport } from '../actions';
import type { Backup } from '../format';
import { countsText, errorText } from '../text';

/** Written at render, so an import that changes the language shows it in the new one. */
type Message = { text: (i18n: I18n) => string; problem: boolean } | null;

/** Settings → Your data (spec FR-001): export, import, and the outcome in one line. */
export function BackupSection() {
  const i18n = useI18n();
  const { t, locale } = i18n;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const phoneTransactions = useLedger((s) => s.transactions.length);
  const phoneGoals = useGoals((s) => s.goals.length);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    setMessage(null);
    try {
      await work();
    } finally {
      setBusy(false);
    }
  };

  const onExport = () =>
    run(async () => {
      const outcome = await exportData();
      if (outcome.kind === 'written') {
        setMessage({
          text: (l) =>
            l.t('backup.exported', {
              counts: countsText(outcome.transactions, outcome.goals, l),
              file: outcome.file,
            }),
          problem: false,
        });
      } else if (outcome.kind === 'failed') {
        setMessage({ text: (l) => l.t('backup.exportFailed'), problem: true });
      } else if (outcome.kind === 'unavailable') {
        setMessage({ text: (l) => l.t('backup.dialogUnavailable'), problem: true });
      }
    });

  const onImport = () =>
    run(async () => {
      const outcome = await pickImport();
      if (outcome.kind === 'ready') setPending(outcome.backup);
      else if (outcome.kind === 'unavailable') {
        setMessage({ text: (l) => l.t('backup.dialogUnavailable'), problem: true });
      } else if (outcome.kind === 'unreadable') {
        setMessage({ text: (l) => l.t('backup.readFailed'), problem: true });
      } else if (outcome.kind === 'refused') {
        setMessage({ text: (l) => errorText(outcome.error, l), problem: true });
      }
    });

  const onReplace = () => {
    const backup = pending;
    if (!backup) return;
    setPending(null);
    void run(async () => {
      const ok = await applyImport(backup);
      setMessage(
        ok
          ? {
              text: (l) =>
                l.t('backup.imported', {
                  counts: countsText(backup.transactions.length, backup.goals.length, l),
                }),
              problem: false,
            }
          : { text: (l) => l.t('backup.importFailed'), problem: true },
      );
    });
  };

  return (
    <View style={styles.section}>
      <Text variant="label" color="inkDim" accessibilityRole="header">
        {t('backup.title')}
      </Text>
      <Text>{t('backup.body')}</Text>
      <View style={styles.row}>
        <Button
          label={t('backup.export')}
          variant="tonal"
          onPress={() => void onExport()}
          disabled={busy}
          style={styles.grow}
        />
        <Button
          label={t('backup.import')}
          variant="tonal"
          onPress={() => void onImport()}
          disabled={busy}
          style={styles.grow}
        />
      </View>
      {message ? (
        <Text color={message.problem ? 'loss' : 'inkDim'} accessibilityLiveRegion="polite">
          {message.text(i18n)}
        </Text>
      ) : null}

      <BottomSheet
        visible={pending !== null}
        title={t('backup.confirmTitle')}
        closeLabel={t('backup.cancel')}
        onClose={() => setPending(null)}
        footer={
          <View style={styles.footer}>
            <Button label={t('backup.replace')} variant="destructive" onPress={onReplace} />
            <Button label={t('backup.cancel')} variant="tonal" onPress={() => setPending(null)} />
          </View>
        }
      >
        {pending ? (
          <>
            <Text>
              {t('backup.confirmFile', {
                date: formatDate(toIsoDate(new Date(pending.exportedAt)), locale),
                counts: countsText(pending.transactions.length, pending.goals.length, i18n),
              })}
            </Text>
            <Text>
              {t('backup.confirmPhone', {
                counts: countsText(phoneTransactions, phoneGoals, i18n),
              })}
            </Text>
            <Text color="inkDim">{t('backup.confirmHint')}</Text>
          </>
        ) : null}
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  // Two buttons side by side; at the largest font each wraps its own label.
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: space[3] },
  grow: { flexGrow: 1 },
  footer: { gap: space[3] },
});
