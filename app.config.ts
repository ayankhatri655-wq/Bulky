import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const isBeta = process.env.APP_VARIANT === 'beta';

  return {
    ...config,
    name: isBeta ? 'Bulky Beta' : 'Bulky',
    slug: 'bulky',
    version: '1.1.0',
    orientation: 'portrait',
    scheme: 'bulky',
    userInterfaceStyle: 'automatic',
    icon: './assets/icon.png',
    android: {
      package: isBeta ? 'com.ayankhatri.bulky.beta' : 'com.ayankhatri.bulky',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0A0A0D',
      },
      permissions: [
        'android.permission.INTERNET',
        'android.permission.CAMERA',
        'android.permission.VIBRATE',
      ],
      blockedPermissions: [
        'android.permission.RECORD_AUDIO',
        'android.permission.SYSTEM_ALERT_WINDOW',
      ],
    },
    ios: {
      bundleIdentifier: isBeta ? 'com.ayankhatri.bulky.beta' : 'com.ayankhatri.bulky',
      icon: './assets/icon.png',
    },
    plugins: [
      'expo-router',
      [
        'expo-image-picker',
        {
          photosPermission: 'Allow Bulky to access your photos for workout and progress pictures.',
          cameraPermission: 'Allow Bulky to use your camera for workout and progress photos.',
        },
      ],
      [
        'expo-build-properties',
        {
          android: {
            buildArchs: ['arm64-v8a'],
          },
        },
      ],
    ],
  };
};
