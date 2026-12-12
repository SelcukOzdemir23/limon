import { SegmentedControl } from '@/shared/components/SegmentedControl';
import { useI18n } from '@/shared/i18n';
import { useYardstick } from '../store';
import { YARDSTICKS } from '../units';

/** DESIGN.md yardstick switch: ₺ · $ · € · gr, the selected one lemon (003 FR-001). */
export function YardstickSwitch({ compact = false }: { compact?: boolean }) {
  const { t } = useI18n();
  const unit = useYardstick((s) => s.unit);
  const choose = useYardstick((s) => s.choose);
  return (
    <SegmentedControl
      label={t('yard.switch')}
      accent
      compact={compact}
      value={unit}
      onChange={(u) => void choose(u)}
      options={YARDSTICKS.map((y) => ({
        value: y.id,
        label: t(y.labelKey),
        a11yLabel: t(y.nameKey),
      }))}
    />
  );
}
