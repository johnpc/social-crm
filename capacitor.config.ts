import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.jpc.socialcrm',
  appName: 'jpc.crm',
  webDir: 'dist',
  server: {
    hostname: 'crm.jpc.io',
    androidScheme: 'https',
  },
  ios: {
    contentInset: 'always',
    backgroundColor: '#F5DEB3',
  },
};

export default config;
