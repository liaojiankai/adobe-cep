import { CEP_Config } from 'vite-cep-plugin';

import { version } from './package.json';

const config: CEP_Config = {
  version,
  id: 'com.bolt.cep',
  displayName: 'Bolt CEP',
  symlink: 'local',
  port: 3000,
  servePort: 5000,
  startingDebugPort: 8860,
  extensionManifestVersion: 6.0,
  requiredRuntimeVersion: 9.0,
  hosts: [
    { name: 'ILST', version: '[0.0,99.9]' },
    { name: 'PHXS', version: '[0.0,99.9]' },
  ],

  type: 'Panel',
  iconDarkNormal: './src/assets/light-icon.png',
  iconNormal: './src/assets/dark-icon.png',
  iconDarkNormalRollOver: './src/assets/light-icon.png',
  iconNormalRollOver: './src/assets/dark-icon.png',
  parameters: [
    '--v=0',
    '--enable-nodejs',
    '--mixed-context',
    '--enable-media-stream',
    '--enable-speech-input',
    '--enable-file-cookies',
    '--persist-session-cookies',
    // '--disable-image-loading',
    // '--disable-javascript-open-windows',
    // '--disable-javascript-close-windows',
    '--disable-javascript-access-clipboard',
    // '--disable-site-isolation-trials',
    // '--enable-caret-browsing',
    // '--proxy-auto-detect',
    // '--user-agent',
    // '--disable-application-cache',
    // '--disable-pinch',
    '--allow-file-access',
    '--allow-file-access-from-files',
    // '--disable-popup-blocking',
    // '--aggressive-cache-discard',
    // '--winhttp-proxy-resolver',
  ],
  width: 500,
  height: 550,

  panels: [
    {
      mainPath: './main/index.html',
      name: 'main',
      panelDisplayName: 'Bolt CEP',
      autoVisible: true,
      minWidth: 450,
      minHeight: 850,
    },
  ],
  build: {
    jsxBin: 'off',
    sourceMap: true,
  },
  zxp: {
    country: 'US',
    province: 'CA',
    org: 'Company',
    password: 'password',
    tsa: [
      'http://timestamp.digicert.com/', // Windows Only
      'http://timestamp.apple.com/ts01', // MacOS Only
    ],
    allowSkipTSA: false,
    sourceMap: false,
    jsxBin: 'off',
  },
  installModules: [],
  copyAssets: [],
  copyZipAssets: [],
};
export default config;
