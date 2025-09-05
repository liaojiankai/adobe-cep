/* eslint-disable no-undef */
import { fs, http, https, os, path } from '@lib/cep/node';
import { ns } from '@shared/shared';

import { DOWN_FOLDER, isCEPEnvironment, TMP_FOLDER } from '../constants';

export const TEMP_PATH = (() => {
  if (!isCEPEnvironment) return '';
  const homeDir = os.homedir();
  const platform = os.platform();
  const bundleId = ns;

  let temp: string;
  if (platform === 'darwin') {
    // ~/Library/Caches/{BundleId}/{}
    temp = path.join(homeDir, 'Library', 'Caches', bundleId, 'images');
  } else {
    // Windows: %LOCALAPPDATA%\Temp\{BundleId}\ 或 系统临时目录
    const appData =
      process.env.LOCALAPPDATA || path.join(homeDir, 'AppData', 'Local');
    temp = path.join(appData, 'Temp', bundleId, 'images');
  }

  // 确保目录存在
  try {
    if (!fs.existsSync(temp)) {
      fs.mkdirSync(temp, { recursive: true });
    }
  } catch (error) {
    console.warn('Failed to create temp directory:', error);
    // fallback 到系统临时目录
    temp = path.join(os.tmpdir(), bundleId);
    try {
      if (!fs.existsSync(temp)) {
        fs.mkdirSync(temp, { recursive: true });
      }
    } catch (fallbackError) {
      console.error('Failed to create fallback temp directory:', fallbackError);
    }
  }

  return temp;
})();

/**
 * 在临时目录中创建文件路径
 * @param filename 文件名
 * @param subdir 子目录（可选）
 */
export const getTempFilePath = (filename: string, subdir?: string): string => {
  if (subdir) {
    const fullDir = path.join(TEMP_PATH, subdir);
    try {
      if (!fs.existsSync(fullDir)) {
        fs.mkdirSync(fullDir, { recursive: true });
      }
    } catch (error) {
      console.warn('Failed to create subdirectory:', error);
    }
    return path.join(fullDir, filename);
  }
  return path.join(TEMP_PATH, filename);
};

/**
 * 检查文件是否存在
 * @param filePath 文件路径
 */
export const fileExists = (filePath: string): boolean => {
  try {
    return fs.existsSync(filePath);
  } catch (error) {
    console.error('Error checking file existence:', error);
    return false;
  }
};

/**
 * 根据文件路径获取 File 对象（类似于 input 元素获取的 File）
 * @param filePath 文件路径
 * @returns File 对象
 */
export const getFile = (filePath: string): File => {
  try {
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    // 获取文件统计信息
    const stats = fs.statSync(filePath);

    // 检查是否为文件
    if (!stats.isFile()) {
      throw new Error(`Path is not a file: ${filePath}`);
    }

    // 读取文件内容
    const buffer = fs.readFileSync(filePath);

    // 获取文件名和扩展名
    const fileName = path.basename(filePath);
    const ext = path.extname(filePath).toLowerCase();

    // 支持的图片类型
    const supportedImageTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.svg': 'image/svg+xml',
    };

    // 检查是否为支持的图片类型
    if (!supportedImageTypes[ext]) {
      throw new Error(
        `Unsupported image type: ${ext}. Supported types: ${Object.keys(supportedImageTypes).join(', ')}`
      );
    }

    // 获取图片 MIME 类型
    const getMimeType = (extension: string): string => {
      return supportedImageTypes[extension];
    };

    const mimeType = getMimeType(ext);
    const fileSize = stats.size;
    const lastModified = stats.mtime.getTime();

    // 创建标准 File 对象
    let file: File;

    try {
      // 尝试使用标准的 File 构造函数
      file = new File([buffer as any], fileName, {
        type: mimeType,
        lastModified: lastModified,
      });
    } catch {
      // 如果 File 构造函数不可用，创建一个完全兼容的对象
      const blob = new Blob([buffer as any], { type: mimeType });

      // 创建一个完全符合 File 接口的对象
      file = Object.create(File.prototype);

      // 复制 Blob 的所有属性和方法
      Object.setPrototypeOf(file, blob);

      // 设置 File 特有的属性
      Object.defineProperties(file, {
        name: {
          value: fileName,
          writable: false,
          enumerable: true,
          configurable: false,
        },
        lastModified: {
          value: lastModified,
          writable: false,
          enumerable: true,
          configurable: false,
        },
        webkitRelativePath: {
          value: '',
          writable: false,
          enumerable: true,
          configurable: false,
        },
        size: {
          value: fileSize,
          writable: false,
          enumerable: true,
          configurable: false,
        },
        type: {
          value: mimeType,
          writable: false,
          enumerable: true,
          configurable: false,
        },
      });

      // 绑定 Blob 方法
      file.arrayBuffer = blob.arrayBuffer.bind(blob);
      file.slice = blob.slice.bind(blob);
      file.stream = blob.stream.bind(blob);
      file.text = blob.text.bind(blob);

      // 添加 toString 方法
      file.toString = () => `[object File]`;
    }

    return file;
  } catch (error) {
    console.error('Error reading file:', error);
    throw error;
  }
};

/**
 * 获取图片文件并转换为 base64
 * @param filePath 图片文件路径
 * @returns base64 格式的图片数据
 */
export const getImage2Base64 = async (filePath: string): Promise<string> => {
  try {
    // 检查文件是否存在
    if (!fs.existsSync(filePath)) {
      throw new Error(`Image file not found: ${filePath}`);
    }

    // 获取文件统计信息
    const stats = fs.statSync(filePath);

    // 检查是否为文件
    if (!stats.isFile()) {
      throw new Error(`Path is not a file: ${filePath}`);
    }

    // 读取文件内容
    const buffer = fs.readFileSync(filePath);

    // 获取文件扩展名
    const ext = path.extname(filePath).toLowerCase();

    // 根据扩展名确定 MIME 类型
    const getMimeType = (extension: string): string => {
      const mimeTypes: Record<string, string> = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.bmp': 'image/bmp',
        '.webp': 'image/webp',
        '.svg': 'image/svg+xml',
      };
      return mimeTypes[extension] || 'image/jpeg'; // 默认为 jpeg
    };

    const mimeType = getMimeType(ext);

    // 将 buffer 转换为 base64
    const base64Data = buffer.toString('base64');

    // 返回完整的 data URL 格式
    return `data:${mimeType};base64,${base64Data}`;
  } catch (error) {
    console.error('Error converting image to base64:', error);
    throw error;
  }
};

export const downloadImage = async (url: string): Promise<string> => {
  try {
    // 创建下载目录
    const downloadDir = path.join(DOWN_FOLDER || '');

    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }

    const urlObj = new URL(url);
    let fileName = path.basename(urlObj.pathname);

    if (!fileName || fileName === '/') {
      fileName = `image-${Date.now()}.png`;
    }

    const localFilePath = path.join(downloadDir, fileName);

    return new Promise((resolve, reject) => {
      if (fs.existsSync(localFilePath)) {
        resolve(localFilePath);
        return;
      }
      const client = url.startsWith('https://') ? https : http;

      client
        .get(url, response => {
          if (response.statusCode !== 200) {
            reject(
              new Error(
                `HTTP ${response.statusCode}: ${response.statusMessage}`
              )
            );
            return;
          }

          const fileStream = fs.createWriteStream(localFilePath);

          response.pipe(fileStream);

          fileStream.on('finish', () => {
            fileStream.close();
            resolve(localFilePath);
          });

          fileStream.on('error', err => {
            fs.unlink(localFilePath, () => {}); // 删除不完整的文件
            reject(err);
          });
        })
        .on('error', err => {
          reject(err);
        });
    });
  } catch (error) {
    console.error('下载图片失败:', error);
    throw error;
  }
};

export const downloadTmpImage = async (url: string): Promise<string> => {
  try {
    // 创建下载目录
    const downloadDir = path.join(TMP_FOLDER || '');

    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir, { recursive: true });
    }

    const urlObj = new URL(url);
    let fileName = path.basename(urlObj.pathname);

    if (!fileName || fileName === '/') {
      fileName = `image-${Date.now()}.png`;
    }

    const localFilePath = path.join(downloadDir, fileName);

    return new Promise((resolve, reject) => {
      if (fs.existsSync(localFilePath)) {
        resolve(localFilePath);
        return;
      }
      const client = url.startsWith('https://') ? https : http;

      client
        .get(url, response => {
          if (response.statusCode !== 200) {
            reject(
              new Error(
                `HTTP ${response.statusCode}: ${response.statusMessage}`
              )
            );
            return;
          }

          const fileStream = fs.createWriteStream(localFilePath);

          response.pipe(fileStream);

          fileStream.on('finish', () => {
            fileStream.close();
            resolve(localFilePath);
          });

          fileStream.on('error', err => {
            fs.unlink(localFilePath, () => {}); // 删除不完整的文件
            reject(err);
          });
        })
        .on('error', err => {
          reject(err);
        });
    });
  } catch (error) {
    console.error('下载图片失败:', error);
    throw error;
  }
};
