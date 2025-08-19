import os from 'os';
import path from 'path';

export const BASE_ROAMING_TEMP = (() => {
  // export const BASE_ROAMING_TEMP = (() => {
  const homeDir = os.homedir();
  const platform = os.platform();

  let temp: string;
  if (platform === 'darwin') {
    temp = path.join(homeDir, 'Library', 'Logs', 'Adobe', 'CEP');
  } else {
    temp = path.join(homeDir, 'AppData', 'Local', 'Adobe', 'CEP', 'logs');
  }

  return temp;
})();

// Windows:%LocalAppData%\{ns}\Cache
// macOS:~/Library/Caches/{ns}
