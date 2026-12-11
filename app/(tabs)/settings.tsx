import { Linking, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import { Screen } from '@/shared/components/Screen';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { product } from '@/shared/product';
import { space } from '@/shared/theme/tokens';
import { useTheme } from '@/shared/theme/useTheme';
import { assetById } from '@/features/prices/assets';
import { SOURCES } from '@/features/prices/sources';

export default function Settings() {
  const { c } = useTheme();
  const { t } = useI18n();
  const version = Constants.expoConfig?.version ?? '';

  return (
    <Screen>
      <Text variant="headline" accessibilityRole="header">
        {t('settings.title')}
      </Text>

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
            <Text
              variant="caption"
              accessibilityRole="link"
              onPress={() => void Linking.openURL(source.website)}
              style={styles.link}
            >
              {source.website.replace('https://', '')}
            </Text>
          </View>
        ))}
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
  link: { textDecorationLine: 'underline', paddingVertical: space[2] },
});
