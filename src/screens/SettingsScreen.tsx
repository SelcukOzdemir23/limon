import { StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { ExternalLink } from '@/shared/components/ExternalLink';
import { Screen } from '@/shared/components/Screen';
import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { useLanguage } from '@/shared/i18n/language';
import { product } from '@/shared/product';
import { space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { assetById } from '@/features/prices/assets';
import { SOURCES } from '@/features/prices/sources';
import { BackupSection } from '@/features/backup/components/BackupSection';
import { HistorySources } from '@/features/yardstick/components/HistorySources';
import { useNow } from '@/shared/useNow';

export function SettingsScreen() {
  const { c } = useTheme();
  const { t } = useI18n();
  const version = Constants.expoConfig?.version ?? '';
  const now = useNow();
  const language = useLanguage((s) => s.choice);

  return (
    <Screen>
      <Text variant="headline" accessibilityRole="header">
        {t('settings.title')}
      </Text>

      <View style={styles.section}>
        <Text variant="label" color="inkDim" accessibilityRole="header">
          {t('settings.languageTitle')}
        </Text>
        <SegmentedControl
          wrap
          label={t('settings.languageTitle')}
          value={language}
          onChange={(choice) => void useLanguage.getState().choose(choice)}
          options={[
            { value: 'system', label: t('settings.languageSystem') },
            // Each language is named in itself, so it can be found from either.
            { value: 'tr', label: 'Türkçe' },
            { value: 'en', label: 'English' },
          ]}
        />
      </View>

      <BackupSection />

      <View style={styles.section}>
        <Text variant="label" color="inkDim" accessibilityRole="header">
          {t('settings.privacyTitle')}
        </Text>
        <Text>{t('settings.privacy')}</Text>
      </View>

      <View style={styles.section}>
        <Text variant="label" color="inkDim" accessibilityRole="header">
          {t('settings.sourcesTitle')}
        </Text>
        {SOURCES.map((source) => (
          <View key={source.id} style={[styles.source, { borderBottomColor: c.line }]}>
            <Text variant="title">{source.name}</Text>
            <Text variant="caption" color="inkDim">
              {source.assets.map((a) => t(assetById(a).nameKey)).join(', ')}
            </Text>
            <ExternalLink url={source.website} />
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text variant="label" color="inkDim" accessibilityRole="header">
          {t('sources.historyTitle')}
        </Text>
        <HistorySources now={now} />
      </View>

      <Text variant="caption" color="inkDim">
        {t('settings.about', { name: product.name, version })}
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: space[3] },
  source: { gap: space[1], paddingBottom: space[3], borderBottomWidth: StyleSheet.hairlineWidth },
});
