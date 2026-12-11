import type { NavigatorScreenParams } from '@react-navigation/native';
import type { AssetId } from '@/features/prices/assets';

export type TabParamList = {
  Overview: undefined;
  Goals: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  AssetDetail: { asset: AssetId };
  Transactions: undefined;
  Prices: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
