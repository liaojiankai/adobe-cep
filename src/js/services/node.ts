import { child_process, os } from '@lib/cep/node';

export function copyToClipboard(txt: string) {
  const isMac = os.platform() === 'darwin';
  const cmd = isMac
    ? 'cmd.exe /c echo ' + txt + '| clip'
    : 'echo "' + txt + '" | pbcopy';
  return new Promise<void>((resolve, reject) => {
    child_process.exec(cmd, error => {
      if (error) {
        alert(error.message);
        reject(error);
      } else {
        resolve();
      }
    });
  });
}
