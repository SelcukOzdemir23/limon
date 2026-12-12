import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '@/shared/components/Button';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { StatusBarScrim } from '@/shared/components/StatusBarScrim';
import { Text } from '@/shared/components/Text';
import { useI18n, type I18n } from '@/shared/i18n';
import { useLanguage } from '@/shared/i18n/language';
import { space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { applyImport, pickImport } from '@/features/backup/actions';
import { errorText } from '@/features/backup/text';
import { YardstickSwitch } from '@/features/yardstick/components/YardstickSwitch';
import { useOnboarding } from '../store';

const STEPS = 3;
const TITLES = ['intro.1.title', 'intro.2.title', 'intro.3.title'] as const;

/** First-run introduction (spec 006): three steps of type, one choice each, no pictures. */
export function Onboarding() {
  const { c } = useTheme();
  const i18n = useI18n();
  const { t } = i18n;
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  // Written at render, so a file that changes the language shows its reason in it.
  const [problem, setProblem] = useState<((l: I18n) => string) | null>(null);
  const scroll = useRef<ScrollView>(null);
  const language = useLanguage((s) => s.choice);
  const finish = useOnboarding((s) => s.finish);
  const last = step === STEPS - 1;
  const title = t(TITLES[step] ?? 'intro.1.title');

  // System back walks back through the steps; on the first it leaves the app (FR-003).
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 0) return false;
      setStep(step - 1);
      return true;
    });
    return () => sub.remove();
  }, [step]);

  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    AccessibilityInfo.announceForAccessibility(
      `${t('intro.step', { n: step + 1, total: STEPS })}. ${title}`,
    );
  }, [step, title, t]);

  const onImport = async () => {
    setBusy(true);
    setProblem(null);
    try {
      const outcome = await pickImport();
      if (outcome.kind === 'ready') {
        // The phone is empty here, so there is nothing to confirm replacing (US2-1).
        if (await applyImport(outcome.backup)) await finish();
        else setProblem(() => (l: I18n) => l.t('backup.importFailed'));
      } else if (outcome.kind === 'refused') {
        const { error } = outcome;
        setProblem(() => (l: I18n) => errorText(error, l));
      } else if (outcome.kind === 'unavailable') {
        setProblem(() => (l: I18n) => l.t('backup.dialogUnavailable'));
      } else if (outcome.kind === 'unreadable') {
        setProblem(() => (l: I18n) => l.t('backup.readFailed'));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: c.bg }]}>
      <ScrollView
        ref={scroll}
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space[8] }]}
      >
        <Text variant="label" color="inkDim">
          {t('intro.step', { n: step + 1, total: STEPS })}
        </Text>
        <Text variant="headline" accessibilityRole="header">
          {title}
        </Text>

        {step === 0 ? (
          <>
            <Text>{t('intro.1.body')}</Text>
            <View style={styles.group}>
              <Text variant="label" color="inkDim">
                {t('intro.languageTitle')}
              </Text>
              <SegmentedControl
                wrap
                label={t('intro.languageTitle')}
                value={language}
                onChange={(choice) => void useLanguage.getState().choose(choice)}
                options={[
                  { value: 'system', label: t('settings.languageSystem') },
                  { value: 'tr', label: 'Türkçe' },
                  { value: 'en', label: 'English' },
                ]}
              />
            </View>
          </>
        ) : null}

        {step === 1 ? (
          <>
            <Text>{t('intro.2.body')}</Text>
            <YardstickSwitch />
            <Text color="inkDim">{t('intro.2.later')}</Text>
          </>
        ) : null}

        {last ? (
          <>
            <Text>{t('intro.3.body')}</Text>
            <View style={styles.group}>
              <Text color="inkDim">{t('intro.3.import')}</Text>
              <Button
                label={t('intro.3.importButton')}
                variant="tonal"
                onPress={() => void onImport()}
                disabled={busy}
              />
              {problem ? (
                <Text color="loss" accessibilityLiveRegion="polite">
                  {problem(i18n)}
                </Text>
              ) : null}
            </View>
          </>
        ) : null}
      </ScrollView>
      <StatusBarScrim />

      <View style={[styles.footer, { paddingBottom: insets.bottom + space[5] }]}>
        <Button
          label={last ? t('intro.start') : t('intro.next')}
          onPress={() => (last ? void finish() : setStep(step + 1))}
          disabled={busy}
        />
        {last ? null : (
          <Button label={t('intro.skip')} variant="quiet" onPress={() => void finish()} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: space[5], paddingBottom: space[6], gap: space[5] },
  group: { gap: space[3] },
  footer: { paddingHorizontal: space[5], paddingTop: space[3], gap: space[2] },
});
