import { CEP_Config } from 'vite-cep-plugin';

import { name, version } from './package.json';

// const getVersion = () => {
//   const now = new Date();
//   const year = now.getFullYear();
//   const _month = String(now.getMonth() + 1);
//   const _day = String(now.getDate());
//   const month = _month.length > 1 ? _month : `0${_month}`;
//   const day = _day.length > 1 ? _day : `0${_day}`;
//   const dateStr = `${year}${month}${day}`;
//   return `${version}-${dateStr}`;
// };

const config: CEP_Config = {
  version,
  id: name,
  displayName: name,
  symlink: 'local',
  port: 3000,
  servePort: 5000,
  startingDebugPort: 8080,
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
  maxWidth: 630,
  maxHeight: 1080,
  width: 390,
  height: 450,

  panels: [
    {
      mainPath: './main/index.html',
      name: 'main',
      panelDisplayName: '安踏AI设计',
      autoVisible: true,
      minWidth: 390,
      minHeight: 450,
    },
  ],
  build: {
    jsxBin: 'off',
    sourceMap: true,
  },
  zxp: {
    country: 'XIAMEN',
    province: 'FUJIAN',
    org: 'ANTA',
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
