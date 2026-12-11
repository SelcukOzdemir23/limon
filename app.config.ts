import type { ExpoConfig } from 'expo/config';
import product from './src/shared/product.json';

const config: ExpoConfig = {
  name: product.name,
  slug: product.slug,
  scheme: product.slug,
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  platforms: ['android'],
  android: {
    package: product.androidPackage,
    versionCode: 1,
    predictiveBackGestureEnabled: false,
    // Prices are the only network use (constitution I); nothing else is needed.
    permissions: ['android.permission.INTERNET'],
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.SYSTEM_ALERT_WINDOW',
    ],
  },
  experiments: { tsconfigPaths: true, typedRoutes: false },
  plugins: [
    'expo-router',
    'expo-localization',
    'expo-sqlite',
    [
      'expo-build-properties',
      {
        android: {
          minSdkVersion: 29,
          buildArchs: ['armeabi-v7a', 'arm64-v8a', 'x86_64'],
        },
      },
    ],
  ],
};

export default config;
