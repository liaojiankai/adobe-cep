<script lang="ts" setup>
import { Image } from '@/components';
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { vLoading } from '@/components/loading';
import { BASE_API_URL } from '@/constants';
import { getArtboardToPNG, getCanvasMainImage, getLayers } from '@/ipc';
import { getFile } from '@/services/file';
import { upload } from '@/services/model_server';
import { combineURLs, getToken, to } from '@/utils';

import FormItem from './FormItem.vue';
type Props = {
  label: string;
  tooltip?: string;
  error?: string;
};

withDefaults(defineProps<Props>(), {});

const fileUrl = defineModel('modelValue', {
  //  modelValue?: string | null;
  //  type:
  type: String,
  default: null,
});

const loading = ref(false);

const handleUploadSuccess = (file: UploadFile) => {
  const imageUrl = file.response?.data?.url || file.url;
  fileUrl.value = imageUrl;
  
  // 将上传的图片添加到缓存中
  const imageName = file.name || `上传图片_${Date.now()}`;
  const newImage = {
    label: imageName,
    value: `uploaded_${Date.now()}`,
    url: imageUrl,
    isUploaded: true
  };
  
  // 检查是否已存在相同的图片
  const existingIndex = uploadedImages.value.findIndex(img => img.url === imageUrl);
  if (existingIndex === -1) {
    uploadedImages.value.push(newImage);
    saveUploadedImages();
  }
};

const errorMes = ref();
const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  errorMes.value = error;
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};
// [ { "index": 0, "name": "文本", "visible": true, "locked": false, "typename": "Layer" }, { "index": 1, "name": "T 恤缩览图", "visible": true, "locked": false, "typename": "Layer" }, { "index": 2, "name": "图稿", "visible": true, "locked": false, "typename": "Layer" }, { "index": 3, "name": "参考线", "visible": true, "locked": false, "typename": "Layer" } ]

const layers = ref<any[]>([]);
const uploadedImages = ref<Array<{ label: string; value: string; url: string; isUploaded: boolean }>>([]);

onMounted(async () => {
  await loadLayers();
  loadUploadedImages();
  
  // 默认选择画布主图
  if (layers.value.length > 0) {
    fileUrl.value = null; // 清空之前的图片
    handleCanvasMainImage();
  }
});

const loadLayers = async () => {
  const _layers = await getLayers();
  console.log('Layers:', _layers);
  
  // 添加画布主图选项
  const canvasOption = {
    label: '画布主图 (当前可见图层)',
    value: 'canvas',
    isCanvas: true
  };
  
  const layerOptions = _layers
    .filter(layer => layer.visible)
    .map(layer => ({
      label: layer.name,
      value: layer.index,
      isCanvas: false
    }));
  
  layers.value = [canvasOption, ...layerOptions];
};

const loadUploadedImages = () => {
  // 从localStorage加载已上传的图片
  const cached = localStorage.getItem('uploadedImages');
  if (cached) {
    try {
      uploadedImages.value = JSON.parse(cached);
    } catch (error) {
      console.error('解析缓存的图片数据失败:', error);
      uploadedImages.value = [];
    }
  }
};

const saveUploadedImages = () => {
  // 保存到localStorage
  localStorage.setItem('uploadedImages', JSON.stringify(uploadedImages.value));
};

const clearUploadedImages = () => {
  // 清除已上传的图片缓存
  uploadedImages.value = [];
  localStorage.removeItem('uploadedImages');
};

// 获取所有选项（图层 + 已上传的图片）
const allOptions = computed(() => {
  return [...layers.value, ...uploadedImages.value];
});

const temp = ref();

const handleCanvasMainImage = async () => {
  try {
    loading.value = true;
    const [err, url] = await to(layerToUrl('canvas', 'canvas_main_image.png'));
    
    if (err) {
      console.error('导出画布主图失败:', err);
      alert('导出画布主图失败，请重试');
      return;
    }
    
    fileUrl.value = url!;
  } catch (error) {
    console.error('处理画布主图时发生错误:', error);
    alert('处理画布主图时发生错误，请重试');
  } finally {
    loading.value = false;
  }
};

const layerToUrl = async (index: number | string, fileName: string) => {
  try {
    // 如果是画布主图
    if (index === 'canvas') {
      const localPath = await getCanvasMainImage(fileName);
      
      if (!localPath) {
        throw new Error('画布主图导出失败，未返回文件路径');
      }
      
      // 获取文件对象
      const file = await getFile(localPath);
      
      // 上传文件
      const res = await upload(file);
      
      return res.url;
    }
    
    // 如果是单个图层
    const localPath = await getArtboardToPNG(index as number, fileName);
    
    if (!localPath) {
      throw new Error('图层导出失败，未返回文件路径');
    }
    
    // 获取文件对象
    const file = await getFile(localPath);
    
    // 上传文件
    const res = await upload(file);
    
    return res.url;
    
  } catch (error) {
    throw error;
  }
};

const handleChange = async (value: string | number) => {
  loading.value = true;
  
  try {
    // 如果是画布主图
    if (value === 'canvas') {
      await handleCanvasMainImage();
      return;
    }
    
    // 如果是已上传的图片
    if (typeof value === 'string' && value.startsWith('uploaded_')) {
      const uploadedImage = uploadedImages.value.find(img => img.value === value);
      if (uploadedImage) {
        fileUrl.value = uploadedImage.url;
        loading.value = false;
        return;
      }
    }
    
    // 如果是单个图层
    const index = Number(value);
    temp.value = index;
    
    const [err, url] = await to(layerToUrl(index, 'main_image.png'));
    
    if (err) {
      // 根据错误类型提供更具体的提示
      let errorMessage = '导出主图图层失败';
      if (err.message) {
        if (err.message.includes('没有活动的文档')) {
          errorMessage = '请先打开一个Illustrator文档';
        } else if (err.message.includes('文档中没有找到图层')) {
          errorMessage = err.message;
        } else if (err.message.includes('无效的图层索引')) {
          errorMessage = err.message;
        } else if (err.message.includes('目标图层不可见')) {
          errorMessage = err.message;
        } else if (err.message.includes('导出文件失败')) {
          errorMessage = '导出文件失败，请检查文件权限';
        } else if (err.message.includes('图层导出失败，未返回文件路径')) {
          errorMessage = '图层导出失败，请检查Illustrator文档状态';
        } else {
          errorMessage = err.message;
        }
      }
      
      alert(errorMessage);
      return;
    }
    
    fileUrl.value = url!;
    
  } catch (error) {
    alert('处理图层导出时发生未知错误，请重试');
  } finally {
    loading.value = false;
  }
};

const onUploadRequest = async (options: any) => {
  loading.value = true;
  const file = options.file;
  const [, res] = await to(upload(file));
  loading.value = false;
  return res;
};

// 暴露清除缓存的方法
defineExpose({
  clearUploadedImages
});
</script>

<template>
  <FormItem :label="label" icon="Question" :tooltip="tooltip" :error="error">
    <!-- form[field.name] -->
    <Select
      :options="allOptions"
      class="flex-1"
      size="medium"
      :disabled="false"
      placeholder="请选择主图图层或上传的图片..."
      @change="handleChange"
    />
    <Upload
      style="flex: 0 0 90px"
      :action="combineURLs(BASE_API_URL, '/private/uploads')"
      :headers="{ token: getToken() }"
      :http-request="onUploadRequest"
      @upload-success="file => handleUploadSuccess(file)"
      @upload-error="handleUploadError"
    >
    </Upload>
  </FormItem>
  <div v-loading="loading" class="h-[126px] bg-fill-1 flex-center mb-2">
    <Image
      v-if="fileUrl"
      :key="fileUrl"
      style="border: 0.5px solid #fff; background-color: #fff"
      :src="fileUrl"
      fit="scale-down"
      class="!h-[100px]"
    />
  </div>
</template>
