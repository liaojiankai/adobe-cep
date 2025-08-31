// 专门针对Illustrator插件环境的复制功能
export function copyToClipboard(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // 检测是否在Illustrator插件环境中
    const isInIllustrator = typeof window !== 'undefined' && 
                           (window as any).__adobe_cep__ || 
                           (window as any).cep;
    
    if (isInIllustrator) {
      // 在Illustrator插件环境中，使用更兼容的方法
      copyInIllustrator(text, resolve, reject);
    } else {
      // 在普通浏览器环境中，使用标准方法
      copyInBrowser(text, resolve, reject);
    }
  });
}

function copyInIllustrator(text: string, resolve: () => void, reject: (error: any) => void) {
  try {
    // 方法1: 尝试使用execCommand
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.cssText = `
      position: fixed !important;
      left: -9999px !important;
      top: -9999px !important;
      opacity: 0 !important;
      pointer-events: none !important;
      z-index: -1 !important;
      width: 1px !important;
      height: 1px !important;
    `;
    
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    const successful = document.execCommand('copy');
    document.body.removeChild(textArea);
    
    if (successful) {
      resolve();
    } else {
      // 方法2: 如果execCommand失败，尝试使用Selection API
      copyWithSelection(text, resolve, reject);
    }
  } catch (error) {
    console.warn('execCommand failed, trying Selection API:', error);
    copyWithSelection(text, resolve, reject);
  }
}

function copyWithSelection(text: string, resolve: () => void, reject: (error: any) => void) {
  try {
    const selection = window.getSelection();
    const range = document.createRange();
    
    // 创建临时元素
    const tempElement = document.createElement('div');
    tempElement.textContent = text;
    tempElement.style.cssText = `
      position: fixed !important;
      left: -9999px !important;
      top: -9999px !important;
      opacity: 0 !important;
      pointer-events: none !important;
      z-index: -1 !important;
    `;
    
    document.body.appendChild(tempElement);
    
    range.selectNodeContents(tempElement);
    selection?.removeAllRanges();
    selection?.addRange(range);
    
    const successful = document.execCommand('copy');
    selection?.removeAllRanges();
    document.body.removeChild(tempElement);
    
    if (successful) {
      resolve();
    } else {
      // 方法3: 最后的降级方案 - 显示模态框让用户手动复制
      showManualCopyModal(text, resolve, reject);
    }
  } catch (error) {
    console.warn('Selection API failed, showing manual copy modal:', error);
    showManualCopyModal(text, resolve, reject);
  }
}

function copyInBrowser(text: string, resolve: () => void, reject: (error: any) => void) {
  // 在普通浏览器环境中，优先使用现代Clipboard API
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(resolve)
      .catch(error => {
        console.warn('Clipboard API failed, falling back to execCommand:', error);
        copyInIllustrator(text, resolve, reject);
      });
  } else {
    copyInIllustrator(text, resolve, reject);
  }
}

function showManualCopyModal(text: string, resolve: () => void, reject: (error: any) => void) {
  // 创建模态框让用户手动复制
  const modal = document.createElement('div');
  modal.style.cssText = `
    position: fixed !important;
    top: 0 !important;
    left: 0 !important;
    width: 100% !important;
    height: 100% !important;
    background: rgba(0, 0, 0, 0.7) !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    z-index: 999999 !important;
    font-family: Arial, sans-serif !important;
  `;
  
  const content = document.createElement('div');
  content.style.cssText = `
    background: white !important;
    padding: 24px !important;
    border-radius: 8px !important;
    max-width: 500px !important;
    max-height: 400px !important;
    overflow: auto !important;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3) !important;
  `;
  
  const title = document.createElement('h3');
  title.textContent = '复制失败，请手动复制以下内容：';
  title.style.cssText = `
    margin: 0 0 16px 0 !important;
    color: #333 !important;
    font-size: 16px !important;
  `;
  
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.readOnly = true;
  textarea.style.cssText = `
    width: 100% !important;
    height: 120px !important;
    margin: 16px 0 !important;
    padding: 12px !important;
    border: 1px solid #ddd !important;
    border-radius: 4px !important;
    font-family: monospace !important;
    font-size: 14px !important;
    resize: none !important;
    box-sizing: border-box !important;
  `;
  
  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = `
    text-align: center !important;
    margin-top: 16px !important;
  `;
  
  const closeButton = document.createElement('button');
  closeButton.textContent = '关闭';
  closeButton.style.cssText = `
    padding: 8px 20px !important;
    background: #007bff !important;
    color: white !important;
    border: none !important;
    border-radius: 4px !important;
    cursor: pointer !important;
    font-size: 14px !important;
  `;
  
  const copyButton = document.createElement('button');
  copyButton.textContent = '复制到剪贴板';
  copyButton.style.cssText = `
    padding: 8px 20px !important;
    background: #28a745 !important;
    color: white !important;
    border: none !important;
    border-radius: 4px !important;
    cursor: pointer !important;
    font-size: 14px !important;
    margin-left: 8px !important;
  `;
  
  closeButton.onclick = () => {
    document.body.removeChild(modal);
    reject(new Error('User cancelled manual copy'));
  };
  
  copyButton.onclick = () => {
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        alert('内容已复制到剪贴板！');
        document.body.removeChild(modal);
        resolve();
      } else {
        alert('复制失败，请手动选择文本并复制');
      }
    } catch (error) {
      alert('复制失败，请手动选择文本并复制');
    }
  };
  
  buttonContainer.appendChild(closeButton);
  buttonContainer.appendChild(copyButton);
  
  content.appendChild(title);
  content.appendChild(textarea);
  content.appendChild(buttonContainer);
  modal.appendChild(content);
  
  document.body.appendChild(modal);
  
  // 自动聚焦到文本框
  setTimeout(() => {
    textarea.focus();
    textarea.select();
  }, 100);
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
