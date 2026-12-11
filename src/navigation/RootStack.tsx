import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '@/shared/theme/useTheme';
import { AssetDetailScreen } from '@/screens/AssetDetailScreen';
import { PricesScreen } from '@/screens/PricesScreen';
import { TransactionsScreen } from '@/screens/TransactionsScreen';
import { Tabs } from './Tabs';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/** Tabs at the root; detail screens push over them. Screens draw their own headers. */
export function RootStack() {
  const { c } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.bg } }}
    >
      <Stack.Screen name="Tabs" component={Tabs} />
      <Stack.Screen name="AssetDetail" component={AssetDetailScreen} />
      <Stack.Screen name="Transactions" component={TransactionsScreen} />
      <Stack.Screen name="Prices" component={PricesScreen} />
    </Stack.Navigator>
  );
}
