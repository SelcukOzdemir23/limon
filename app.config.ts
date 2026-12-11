import type { ExpoConfig } from 'expo/config';
import product from './src/shared/product.json';

const config: ExpoConfig = {
  name: product.name,
  slug: product.slug,
  scheme: product.slug,
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  // Drawn by scripts/build-icon.py from the theme tokens.
  icon: './assets/icon.png',
  platforms: ['android'],
  android: {
    package: product.androidPackage,
    versionCode: 1,
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      monochromeImage: './assets/adaptive-monochrome.png',
      backgroundColor: '#15171A',
    },
    predictiveBackGestureEnabled: false,
    // Prices are the only network use (constitution I); nothing else is needed.
    permissions: ['android.permission.INTERNET'],
    blockedPermissions: [
      'android.permission.RECORD_AUDIO',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.VIBRATE',
    ],
  },
  experiments: { tsconfigPaths: true, typedRoutes: false },
  plugins: [
    'expo-router',
    'expo-localization',
    // Fonts are built into the app, so text renders on the first frame (SC-002).
    [
      'expo-font',
      {
        fonts: ['400Regular', '500Medium', '600SemiBold'].map(
          (w) => `node_modules/@expo-google-fonts/geist/${w}/Geist_${w}.ttf`,
        ),
      },
    ],
    'expo-sqlite',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-light.png',
        imageWidth: 160,
        backgroundColor: '#F6F6F3',
        dark: { image: './assets/splash-dark.png', backgroundColor: '#0F1113' },
      },
    ],
    [
      'expo-build-properties',
      {
        android: {
          minSdkVersion: 29,
          buildArchs: ['armeabi-v7a', 'arm64-v8a', 'x86_64'],
          // Small APK: R8 strips unused code and resources, native libraries are
          // compressed. Releases are built per ABI (README, Build).
          enableMinifyInReleaseBuilds: true,
          enableShrinkResourcesInReleaseBuilds: true,
          useLegacyPackaging: true,
        },
      },
    ],
  ],
};

export default config;
