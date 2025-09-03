import CSInterface from '@lib/cep/csinterface';
import { fs, os, path } from '@lib/cep/node';

// Vite 构建时注入的全局变量
export const BASE_API = window.__APP__!.AT_BASE_API;
export const USERNAME = window.__APP__!.AT_USERNAME;
export const PASSWORD = window.__APP__!.AT_PASSWORD;

// CEP环境检测
export const isCEPEnvironment = ((): boolean => {
  return !!(
    typeof window !== 'undefined' &&
    (window.cep || window.cep_node || window.__adobe_cep__)
  );
})();

export const csi = new CSInterface();
export const EXT_ROOT = isCEPEnvironment ? csi?.getSystemPath('extension') : '';
export const USER_DATA = isCEPEnvironment ? csi?.getSystemPath('userData') : '';

console.log('EXT_ROOT: ', EXT_ROOT);
console.log('USER_DATA: ', USER_DATA);

export const EXP_FOLDER = EXT_ROOT
  ? path.join(EXT_ROOT, 'assets', 'export')
  : '';
export const DOWN_FOLDER = EXT_ROOT
  ? path.join(EXT_ROOT, 'assets', 'download')
  : '';

// export const BASE_API_URL = 'http://10.215.133.170/model_center_dev';
export const BASE_API_URL = BASE_API;
// export const BASE_API_URL = (() => (isCEPEnvironment ? BASE_API : BASE_API))();

if (isCEPEnvironment) {
  console.log('USER_DATA: ', USER_DATA);
  console.log('os.tmpdir(): ', os.tmpdir());
}

export const initFolders = () => {
  if (!isCEPEnvironment) {
    console.warn('Not in CEP environment, skipping folder initialization');
    return;
  }

  const genFolders = () => {
    [EXP_FOLDER, DOWN_FOLDER].forEach(item => {
      if (item && !fs.existsSync(item)) {
        fs.mkdirSync(item, { recursive: true });
      }
    });
  };

  genFolders();
};
