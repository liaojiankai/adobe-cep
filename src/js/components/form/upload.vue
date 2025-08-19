<!--
使用示例：
<script setup>
import { ref } from 'vue'
import Upload from '@/components/form/upload.vue'

// 文件列表数据结构：
// UploadFile {
//   url?: string;        // 文件URL
//   name: string;        // 文件名
//   status: 'error' | 'done' | 'uploading' | 'removed';  // 状态
//   percentage?: number; // 上传进度
//   size?: number;       // 文件大小
//   uid: number;         // 唯一标识
//   raw?: File;          // 原始文件对象
//   response?: any;  // 服务器响应
// }

const files = ref([])

const handleUpload = (uploadedFiles) => {
  console.log('开始上传文件:', uploadedFiles)
}

const handleUploadSuccess = (file) => {
  console.log('上传成功:', file)
}

const handleUploadError = (file, error) => {
  console.error('上传失败:', file, error)
}

const handleRemove = (file) => {
  console.log('删除文件:', file)
}

// 自定义上传函数示例
const customHttpRequest = (options) => {
  const xhr = new XMLHttpRequest()
  const formData = new FormData()

  formData.append('file', options.file)

  // 监听上传进度
  xhr.upload.addEventListener('progress', (event) => {
    if (options.onProgress) {
      options.onProgress(event)
    }
  })

  // 监听请求完成
  xhr.addEventListener('load', () => {
    if (xhr.status === 200) {
      try {
        const response = JSON.parse(xhr.responseText)
        if (options.onSuccess) {
          options.onSuccess(response)
        }
      } catch (error) {
        if (options.onError) {
          options.onError(new Error('响应解析失败'))
        }
      }
    } else {
      if (options.onError) {
        options.onError(new Error(`上传失败: ${xhr.statusText}`))
      }
    }
  })

  // 监听错误
  xhr.addEventListener('error', () => {
    if (options.onError) {
      options.onError(new Error('网络错误'))
    }
  })

  // 发送请求
  xhr.open('POST', options.action)

  // 设置请求头
  if (options.headers) {
    Object.keys(options.headers).forEach(key => {
      xhr.setRequestHeader(key, options.headers[key])
    })
  }

  // 设置凭证
  if (options.withCredentials) {
    xhr.withCredentials = true
  }

  xhr.send(formData)

  return xhr
}
</script>


<template>
  // 使用默认上传方式
  <Upload
    v-model:file-list="files"
    :multiple="true"
    :max-files="5"
    :max-size="10"
    accept="image/*"
    upload-url="/api/upload"
    :headers="{ 'Authorization': 'Bearer token' }"
    :data="{ userId: 123 }"
    :with-credentials="true"
    drag-upload
    show-file-list
    @upload="handleUpload"
    @upload-success="handleUploadSuccess"
    @upload-error="handleUploadError"
    @remove="handleRemove"
  >
    <div class="upload-area">
      点击或拖拽文件到此处上传
    </div>
  </Upload>

  // 使用自定义上传函数
  <Upload
    v-model:file-list="files"
    :multiple="true"
    :max-files="5"
    :max-size="10"
    accept="image/*"
    upload-url="/api/custom-upload"
    :http-request="customHttpRequest"
    drag-upload
    show-file-list
    @upload="handleUpload"
    @upload-success="handleUploadSuccess"
    @upload-error="handleUploadError"
    @remove="handleRemove"
  >
    <div class="upload-area">
      自定义上传逻辑
    </div>
  </Upload>
</template>
-->

<script setup lang="ts">
import { computed, ref } from 'vue';

import Icon from '@/components/icon.vue';

type UploadStatus = 'error' | 'done' | 'uploading' | 'removed';

interface UploadRawFile extends File {
  uid: number;
  isDirectory?: boolean;
}

export interface UploadFile {
  url?: string;
  name: string;
  status: UploadStatus;
  percentage?: number;
  size?: number;
  response?: any;
  uid: number;
  raw?: UploadRawFile;
}

interface UploadRequestOptions {
  file: File;
  filename: string;
  action: string;
  headers?: Record<string, string>;
  data?: Record<string, any>;
  withCredentials?: boolean;
  onProgress?: (event: ProgressEvent) => void;
  onSuccess?: (response: any) => void;
  onError?: (error: Error) => void;
}

interface Props {
  accept?: string;
  multiple?: boolean;
  maxSize?: number; // MB
  maxFiles?: number;
  disabled?: boolean;
  label?: string;
  showFileList?: boolean;
  dragUpload?: boolean;
  action?: string; // 上传接口URL
  httpRequest?: (
    options: UploadRequestOptions
  ) => XMLHttpRequest | Promise<any>; // 自定义上传函数
  headers?: Record<string, string>; // 请求头
  data?: Record<string, any>; // 额外数据
  withCredentials?: boolean; // 是否携带凭证
}

interface Emits {
  (e: 'upload', files: File[]): void;
  (e: 'upload-success', file: UploadFile): void;
  (e: 'upload-error', file: UploadFile, error: Error): void;
  (e: 'remove', file: UploadFile): void;
  (e: 'preview', file: UploadFile): void;
}

const props = withDefaults(defineProps<Props>(), {
  accept: 'image/*',
  multiple: false,
  maxSize: 10,
  maxFiles: 5,
  disabled: false,
  label: '',
  showFileList: false,
  dragUpload: false,
  action: '/api/upload',
  headers: () => ({}),
  data: () => ({}),
  withCredentials: false,
});

const emit = defineEmits<Emits>();

const fileList = defineModel<UploadFile[]>('fileList', { default: () => [] });

const fileInput = ref<HTMLInputElement>();
const isDragOver = ref(false);
const uploadFiles = computed(() => fileList.value || []);

const fileCount = computed(() => uploadFiles.value.length);
const canUploadMore = computed(() => fileCount.value < props.maxFiles);

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

const validateFile = (file: File): string | null => {
  if (file.size > props.maxSize * 1024 * 1024) {
    return `文件大小不能超过 ${props.maxSize}MB`;
  }

  if (props.accept && props.accept !== '*/*') {
    const acceptTypes = props.accept.split(',').map(type => type.trim());
    const isValid = acceptTypes.some(type => {
      if (type.startsWith('.')) {
        return file.name.toLowerCase().endsWith(type.toLowerCase());
      }
      return file.type.match(type.replace('*', '.*'));
    });

    if (!isValid) {
      return `不支持的文件类型：${file.name}`;
    }
  }

  return null;
};

const handleFiles = async (files: FileList | File[]) => {
  if (!canUploadMore.value) {
    alert(`最多只能上传 ${props.maxFiles} 个文件`);
    return;
  }

  const fileArray = Array.from(files);
  const validFiles: File[] = [];

  for (const file of fileArray) {
    const error = validateFile(file);
    if (error) {
      alert(error);
      continue;
    }

    // Check if file already exists
    const exists = uploadFiles.value.some(
      f => f.name === file.name && f.size === file.size
    );
    if (exists) {
      continue;
    }

    validFiles.push(file);
  }

  if (validFiles.length === 0) return;

  // 开始上传文件，但不立即添加到列表中
  emit('upload', validFiles);

  // 逐个上传文件
  for (const file of validFiles) {
    try {
      await uploadSingleFile(file);
    } catch (error) {
      console.error('文件上传失败:', error);
    }
  }
};

// 默认上传函数
const defaultHttpRequest = async (
  options: UploadRequestOptions
): Promise<any> => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();

    formData.append('file', options.file);

    // 添加额外数据
    if (options.data) {
      Object.keys(options.data).forEach(key => {
        formData.append(key, options.data![key]);
      });
    }

    // 监听上传进度
    if (options.onProgress) {
      xhr.upload.addEventListener('progress', event => {
        if (event.lengthComputable) {
          options.onProgress!(event);
        }
      });
    }

    // 监听请求完成
    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = xhr.responseText ? JSON.parse(xhr.responseText) : {};
          console.log('response: ', response);

          // 调用成功回调
          if (options.onSuccess) {
            options.onSuccess(response);
          }

          resolve(response);
        } catch {
          const parseError = new Error('响应解析失败');
          if (options.onError) {
            options.onError(parseError);
          }
          reject(parseError);
        }
      } else {
        const httpError = new Error(`上传失败: ${xhr.statusText}`);
        if (options.onError) {
          options.onError(httpError);
        }
        reject(httpError);
      }
    });

    // 监听网络错误
    xhr.addEventListener('error', () => {
      const networkError = new Error('网络错误');
      if (options.onError) {
        options.onError(networkError);
      }
      reject(networkError);
    });

    // 监听请求中止
    xhr.addEventListener('abort', () => {
      const abortError = new Error('请求已中止');
      if (options.onError) {
        options.onError(abortError);
      }
      reject(abortError);
    });

    // 发送请求
    xhr.open('POST', options.action);

    // 设置请求头
    if (options.headers) {
      Object.keys(options.headers).forEach(key => {
        xhr.setRequestHeader(key, options.headers![key]);
      });
    }

    // 设置凭证
    if (options.withCredentials) {
      xhr.withCredentials = true;
    }

    xhr.send(formData);
  });
};

// 上传单个文件
const uploadSingleFile = async (file: File): Promise<UploadFile> => {
  const uid = Date.now() + Math.random() * 1000;
  const rawFile: UploadRawFile = Object.assign(file, { uid });

  // 创建上传文件对象
  const uploadFile: UploadFile = {
    uid,
    name: file.name,
    size: file.size,
    status: 'uploading',
    percentage: 0,
    raw: rawFile,
  };

  // Create preview URL for images
  if (file.type.startsWith('image/')) {
    uploadFile.url = URL.createObjectURL(file);
  }

  // 准备上传选项
  const uploadOptions: UploadRequestOptions = {
    file,
    filename: file.name,
    action: props.action!,
    headers: props.headers,
    data: props.data,
    withCredentials: props.withCredentials,
    onProgress: (event: ProgressEvent) => {
      if (event.lengthComputable) {
        uploadFile.percentage = Math.round((event.loaded / event.total) * 100);
        // 更新文件列表中的进度
        console.log('uploadFile: ', uploadFile.percentage);
        const currentFiles = [...uploadFiles.value];
        const fileIndex = currentFiles.findIndex(f => f.uid === uploadFile.uid);
        if (fileIndex > -1) {
          currentFiles[fileIndex] = { ...uploadFile };
          fileList.value = currentFiles;
        }
      }
    },
    onSuccess: (response: any) => {
      // 上传成功，更新文件状态
      uploadFile.status = 'done';
      uploadFile.percentage = 100;
      uploadFile.response = response;

      // 如果服务器返回了文件URL，使用服务器URL
      if (response && response.url) {
        if (uploadFile.url && uploadFile.url.startsWith('blob:')) {
          URL.revokeObjectURL(uploadFile.url);
        }
        uploadFile.url = response.url;
      }

      // 添加到文件列表中
      const updatedFiles = [...uploadFiles.value, uploadFile];
      fileList.value = updatedFiles;

      // 触发成功事件
      emit('upload-success', uploadFile);
    },
    onError: (error: Error) => {
      // 上传失败
      uploadFile.status = 'error';
      uploadFile.percentage = 0;

      // 触发错误事件
      emit('upload-error', uploadFile, error);

      throw error;
    },
  };

  try {
    // 使用自定义上传函数或默认上传函数
    const httpRequest = props.httpRequest || defaultHttpRequest;
    const result = await httpRequest(uploadOptions);

    console.log(result);

    // 如果函数没有调用onSuccess回调，手动处理成功逻辑
    if (uploadFile.status === 'uploading') {
      uploadOptions.onSuccess!(result);
    }

    return uploadFile;
  } catch (error) {
    // 如果函数没有调用onError回调，手动处理错误逻辑
    if (uploadFile.status === 'uploading') {
      uploadOptions.onError!(error as Error);
    }

    throw error;
  }
};

const handleInputChange = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    handleFiles(target.files);
    target.value = ''; // Reset input
  }
};

const handleDragEnter = (event: DragEvent) => {
  if (!props.dragUpload) return;

  event.preventDefault();
  if (!props.disabled) {
    isDragOver.value = true;
  }
};

const handleDragLeave = (event: DragEvent) => {
  if (!props.dragUpload) return;

  event.preventDefault();
  if (
    !event.relatedTarget ||
    !(event.currentTarget as Element)?.contains(event.relatedTarget as Node)
  ) {
    isDragOver.value = false;
  }
};

const handleDragOver = (event: DragEvent) => {
  if (!props.dragUpload) return;

  event.preventDefault();
};

const handleDrop = (event: DragEvent) => {
  if (!props.dragUpload) return;

  event.preventDefault();
  isDragOver.value = false;

  if (props.disabled) return;

  const files = event.dataTransfer?.files;
  if (files && files.length > 0) {
    handleFiles(files);
  }
};

const triggerUpload = () => {
  if (!props.disabled && canUploadMore.value) {
    fileInput.value?.click();
  }
};

const removeFile = (file: UploadFile) => {
  const currentFiles = [...uploadFiles.value];
  const index = currentFiles.findIndex(f => f.uid === file.uid);
  if (index > -1) {
    if (file.url) {
      URL.revokeObjectURL(file.url);
    }
    currentFiles.splice(index, 1);
    fileList.value = currentFiles;
    emit('remove', file);
  }
};

const previewFile = (file: UploadFile) => {
  emit('preview', file);
};
</script>

<template>
  <div>
    <!-- 上传区域 -->
    <div
      :class="{
        'is-drag-over': isDragOver && dragUpload,
        'is-disabled': disabled || !canUploadMore,
      }"
      v-on="{
        ...(dragUpload && {
          dragenter: handleDragEnter,
          dragleave: handleDragLeave,
          dragover: handleDragOver,
          drop: handleDrop,
        }),
      }"
      @click="triggerUpload"
    >
      <input
        ref="fileInput"
        type="file"
        :accept="accept"
        :multiple="multiple"
        :disabled="disabled"
        class="upload-input"
        @change="handleInputChange"
      />

      <!-- 上传区域内容 - 使用slot -->
      <slot
        :is-drag-over="isDragOver && dragUpload"
        :is-disabled="disabled || !canUploadMore"
        :drag-upload="dragUpload"
        :can-upload-more="canUploadMore"
        :file-count="fileCount"
        :max-files="maxFiles"
        :accept="accept"
        :max-size="maxSize"
        :label="label"
      >
        <!-- 默认内容 -->
        <div
          class="flex items-center justify-center px-2 gap-2 h-[33px] w-[90px] rounded-sm text-center ml-5 cursor-pointer text-sm"
          style="line-height: 33px; border: 1.2px solid var(--line-2)"
        >
          <Icon
            name="Upload"
            style="flex: 0 0 16px; width: 16px; height: 16px"
          />
          <span>上传</span>
          <Icon
            name="Right"
            style="flex: 0 0 16px; width: 16px; height: 16px"
          />
        </div>
      </slot>
    </div>

    <!-- 文件列表 -->
    <slot
      name="file-list"
      :files="uploadFiles"
      :remove-file="removeFile"
      :preview-file="previewFile"
      :format-file-size="formatFileSize"
      :file-count="fileCount"
      :max-files="maxFiles"
      :show-file-list="showFileList"
    >
      <!-- 默认文件列表（简化版） -->
      <div v-if="showFileList && uploadFiles.length > 0" class="file-list">
        <div v-for="file in uploadFiles" :key="file.uid" class="file-item">
          <span>{{ file.name }} ({{ formatFileSize(file.size || 0) }})</span>
          <span v-if="file.status === 'uploading'"
            >{{ Math.round(file.percentage || 0) }}%</span
          >
          <button @click="removeFile(file)">删除</button>
        </div>
      </div>
    </slot>
  </div>
</template>

<style scoped>
.upload-area {
  position: relative;
  cursor: pointer;
}

.upload-area.is-disabled {
  cursor: not-allowed;
}

.upload-input {
  position: absolute;
  width: 0;
  height: 0;
  opacity: 0;
  pointer-events: none;
}

/* 默认文件列表的基础样式 */
.file-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.file-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
</style>
