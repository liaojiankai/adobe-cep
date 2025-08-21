// export const copyToClipboard = (() => {
//   if (navigator.clipboard && navigator.clipboard.writeText) {
//     return (text: string) => navigator.clipboard.writeText(text);
//   }
//   return (text: string) => {
//     return new Promise((resolve, reject) => {
//       const textArea = document.createElement('textarea');
//       textArea.value = text;
//       textArea.style.position = 'fixed';
//       textArea.style.left = '-999999px';
//       textArea.style.opacity = '0';
//       document.body.appendChild(textArea);
//       textArea.select();
//       const successful = document.execCommand('copy');
//       document.body.removeChild(textArea);
//       if (successful) {
//         resolve(true);
//       } else {
//         reject(new Error('Failed to copy text'));
//       }
//     });
//   };
// })();

export function copyToClipboard(text: string) {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      alert('复制成功');
    })
    .catch(err => {
      alert('复制失败' + err.message);
    });
}
export function copyImageToClipboard(imageUrl: string): Promise<void> {
  return new Promise((resolve, reject) => {
    fetch(imageUrl)
      .then(response => response.blob()) // 将图片响应转换为 Blob
      .then(blob => {
        navigator.clipboard
          .write([
            new ClipboardItem({
              'image/png': blob,
            }),
          ])
          .then(() => {
            resolve();
          })
          .catch(err => {
            reject(err);
          });
      })
      .catch(err => {
        reject(err);
      });
  });
}
