import * as sharp from 'sharp';

import { fs } from '../../lib/cep/node';

export async function resizeImage(imagePath: string, maxDimension = 2048) {
  try {
    // 检查文件是否存在
    if (!fs.existsSync(imagePath)) {
      throw new Error(`文件不存在: ${imagePath}`);
    }

    // 获取图片元数据
    const metadata = await sharp(imagePath).metadata();
    const { width, height, format } = metadata;

    console.log(`原始图片信息: ${width}x${height}, 格式: ${format}`);

    // 计算新尺寸
    let newWidth = width;
    let newHeight = height;

    // 如果宽度或高度超过最大限制，进行等比缩放
    if (width > maxDimension || height > maxDimension) {
      const scaleRatio = maxDimension / Math.max(width, height);
      newWidth = Math.round(width * scaleRatio);
      newHeight = Math.round(height * scaleRatio);
    }

    // 如果不需要缩放，不做任何改变
    if (newWidth === width && newHeight === height) {
      return;
    }

    // 需要缩放时，使用临时文件原地替换
    const tempPath = imagePath + '.tmp_' + Date.now();
    try {
      await sharp(imagePath)
        .resize(newWidth, newHeight, {
          fit: 'inside', // 确保图片完全在指定尺寸内
          withoutEnlargement: true, // 不放大图片
          kernel: sharp.kernel.lanczos3, // 使用高质量缩放算法
        })
        .toFile(tempPath);

      // 成功后替换原文件
      fs.unlinkSync(imagePath);
      fs.renameSync(tempPath, imagePath);
      console.log(`图片已原地缩放至 ${newWidth}x${newHeight}: ${imagePath}`);
    } catch (error) {
      // 如果出错，清理临时文件
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
      throw error;
    }

    return true;
  } catch (error) {
    const errorMessage =
      error && typeof error === 'object' && 'message' in error
        ? (error as any).message
        : '未知错误';
    console.error('图片处理错误:', errorMessage);
    throw error;
  }
}

/**
 * 处理 File 对象的图片缩放
 * 与 resizeImage 功能相同，但处理 File 对象
 */
export async function resizeImageFile(file: File, maxDimension = 2048) {
  try {
    // 从 File 对象获取 Buffer
    const fileBuffer = Buffer.from(await (file as any).arrayBuffer());

    // 获取图片元数据
    const metadata = await sharp(fileBuffer).metadata();
    const { width, height, format } = metadata;

    console.log(`原始图片信息: ${width}x${height}, 格式: ${format}`);

    // 计算新尺寸
    let newWidth = width;
    let newHeight = height;

    // 如果宽度或高度超过最大限制，进行等比缩放
    if (width > maxDimension || height > maxDimension) {
      const scaleRatio = maxDimension / Math.max(width, height);
      newWidth = Math.round(width * scaleRatio);
      newHeight = Math.round(height * scaleRatio);
    }

    // 如果不需要缩放，返回原文件
    if (newWidth === width && newHeight === height) {
      console.log(
        `图片尺寸 ${width}x${height} 未超过限制 ${maxDimension}px，无需处理`
      );
      return file;
    }

    // 需要缩放时，处理图片并创建新的 File 对象
    const processedBuffer = await sharp(fileBuffer)
      .resize(newWidth, newHeight, {
        fit: 'inside', // 确保图片完全在指定尺寸内
        withoutEnlargement: true, // 不放大图片
        kernel: sharp.kernel.lanczos3, // 使用高质量缩放算法
      })
      .toBuffer();

    console.log(`图片已缩放至 ${newWidth}x${newHeight}`);

    // 创建新的 File 对象
    const processedFile = createFileFromBuffer(
      processedBuffer,
      file.name,
      file.type
    );

    return processedFile;
  } catch (error) {
    const errorMessage =
      error && typeof error === 'object' && 'message' in error
        ? (error as any).message
        : '未知错误';
    console.error('图片处理错误:', errorMessage);
    throw error;
  }
}

/**
 * 从 Buffer 创建 File 对象
 * 简化的兼容实现
 */
function createFileFromBuffer(
  buffer: Buffer,
  fileName: string,
  mimeType: string
): File {
  // 创建一个简化的 File 兼容对象
  const fileObj = {
    name: fileName,
    size: (buffer as any).length || 0,
    type: mimeType,
    lastModified: Date.now(),
    webkitRelativePath: '',
    // 添加必要的方法
    arrayBuffer: async () => {
      // 返回 buffer 的原始数据
      return (buffer as any).buffer || buffer;
    },
    text: async () => buffer.toString(),
    slice: (start?: number, end?: number, contentType?: string) => {
      const slicedBuffer = buffer.slice(start, end);
      return createFileFromBuffer(
        slicedBuffer,
        fileName,
        contentType || mimeType
      );
    },
    toString: () => '[object File]',
    // 添加一些常见的 File 属性和方法
    constructor: File,
    valueOf: () => fileObj,
  };

  return fileObj as any;
}
