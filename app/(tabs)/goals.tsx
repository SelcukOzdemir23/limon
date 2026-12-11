import { Screen } from '@/shared/components/Screen';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';

export default function Goals() {
  const { t } = useI18n();
  return (
    <Screen>
      <Text variant="headline" accessibilityRole="header">
        {t('goals.title')}
      </Text>
      <Text color="inkDim">{t('goals.later')}</Text>
    </Screen>
  );
}
