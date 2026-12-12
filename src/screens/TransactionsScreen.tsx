import { useMemo } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Screen } from '@/shared/components/Screen';
import { ScreenHeader } from '@/shared/components/ScreenHeader';
import { Text } from '@/shared/components/Text';
import { useI18n } from '@/shared/i18n';
import { ledgerOrder } from '@/features/ledger/ledger';
import { TransactionRow } from '@/features/ledger/components/TransactionRow';
import { useLedger } from '@/features/ledger/store';

/** Every transaction, newest first; a row opens its asset, sold-out ones included (FR-012a). */
export function TransactionsScreen() {
  const { t } = useI18n();
  const navigation = useNavigation();
  const transactions = useLedger((s) => s.transactions);
  const rows = useMemo(() => ledgerOrder(transactions).reverse(), [transactions]);

  return (
    <Screen>
      <ScreenHeader title={t('transactions.title')} />
      {rows.length === 0 ? (
        <Text color="inkDim">{t('transactions.empty')}</Text>
      ) : (
        <View>
          {rows.map((tx) => (
            <TransactionRow
              key={tx.id}
              tx={tx}
              showAsset
              onPress={() => navigation.navigate('AssetDetail', { asset: tx.asset })}
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
