import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pinypal.app',
  appName: 'PinyinPal',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
