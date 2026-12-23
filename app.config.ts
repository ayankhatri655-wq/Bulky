import { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => {
  const isBeta = process.env.APP_VARIANT === 'beta';

  return {
    ...config,
    name: isBeta ? 'Bulky Beta' : 'Bulky',
    slug: 'bulky',
    version: '1.2.0',
    orientation: 'portrait',
    scheme: 'bulky',
    userInterfaceStyle: 'dark',
    backgroundColor: '#0A0A0C',
    icon: './assets/icon.png',
    android: {
      package: isBeta ? 'com.ayankhatri.bulky.beta' : 'com.ayankhatri.bulky',
      backgroundColor: '#0A0A0C',
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#0A0A0C',
      },
      permissions: [
        'android.permission.INTERNET',
        'android.permission.CAMERA',
        'android.permission.READ_MEDIA_IMAGES',
        'android.permission.VIBRATE',
        'android.permission.ACTIVITY_RECOGNITION',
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
        'expo-splash-screen',
        {
          backgroundColor: '#0A0A0C',
          image: './assets/icon.png',
          imageWidth: 180,
          dark: {
            backgroundColor: '#0A0A0C',
            image: './assets/icon.png',
          },
        },
      ],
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
      './plugins/withBulkyWidgets',
    ],
  };
};
