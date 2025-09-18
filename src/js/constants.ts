import CSInterface from '@lib/cep/csinterface';
import { fs, os, path } from '@lib/cep/node';

import config from '../../cep.config';

// Vite 构建时注入的全局变量
export const BASE_API = window.__APP__!.AT_BASE_API;
export const USERNAME = window.__APP__!.AT_USERNAME;
export const PASSWORD = window.__APP__!.AT_PASSWORD;

export const IS_PROD = import.meta.env.MODE === 'production';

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
export const OS_TMPDIR = isCEPEnvironment ? os.tmpdir() : '';

export const EXP_FOLDER = OS_TMPDIR
  ? path.join(OS_TMPDIR, config.id, 'export')
  : '';
export const DOWN_FOLDER = OS_TMPDIR
  ? path.join(OS_TMPDIR, config.id, 'download')
  : '';

export const TMP_FOLDER = OS_TMPDIR
  ? path.join(OS_TMPDIR, config.id, 'tmp')
  : '';

// export const BASE_API_URL = 'http://10.215.133.170/model_center_dev';
export const BASE_API_URL = BASE_API;
// export const BASE_API_URL = (() => (isCEPEnvironment ? BASE_API : BASE_API))();

export const getFilePath = (dir: string, filename: string) => {
  return path.join(dir, filename);
};

console.log('MODE: ', import.meta.env.MODE);
console.log('DEV: ', import.meta.env);

if (isCEPEnvironment) {
  console.log('USER_DATA: ', USER_DATA);
  console.log('OS_TMPDIR: ', os.tmpdir());
  console.log('DOWN_FOLDER: ', DOWN_FOLDER);
  console.log('EXP_FOLDER: ', EXP_FOLDER);
  console.log('BASE_API_URL: ', BASE_API_URL);
}

export const initFolders = () => {
  if (!isCEPEnvironment) {
    console.warn('Not in CEP environment, skipping folder initialization');
    return;
  }

  const genFolders = () => {
    [EXP_FOLDER, DOWN_FOLDER, TMP_FOLDER].forEach(item => {
      if (item && !fs.existsSync(item)) {
        fs.mkdirSync(item, { recursive: true });
      }
    });
  };

  genFolders();
};

initFolders();
