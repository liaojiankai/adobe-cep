<script lang="ts" setup>
import { Icon, Image } from '@/components';
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { vLoading } from '@/components/loading';
import { BASE_API_URL } from '@/constants';
import { getLayers, getPNG } from '@/ipc';
import { getFile } from '@/services/file';
import { upload } from '@/services/model_server';
import { combineURLs, getToken, to } from '@/utils';

type Props = {};

withDefaults(defineProps<Props>(), {});

const fileUrl = defineModel('modelValue', {
  //  modelValue?: string | null;
  //  type:
  type: String,
  default: '',
});

const loading = ref(false);
const selectValue = ref<any>('');

const handleUploadSuccess = (file: UploadFile) => {
  // Object.assign(form, { [fieldName]: file.response?.data?.url });
  const url = file.response?.data?.url || file.url;

  fileUrl.value = url;
  // const options = layers.value
  const index = layers.value.findIndex(item => item.value === 'url');
  if (index === -1) {
    layers.value.push({
      label: filename.value,
      value: url,
      isCanvas: false,
    });
  }
  selectValue.value = url;
};

const errorMes = ref();
const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  errorMes.value = error;
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};

const layers = ref<any[]>([]);

const canvasOption = {
  label: '当前画布',
  value: -1,
  isCanvas: true,
};

onMounted(async () => {
  const _layers = await getLayers();
  console.log('Layers:', layers);
  const options = _layers
    .filter(layer => layer.visible)
    .map(layer => ({
      label: layer.name,
      value: layer.index,
      isCanvas: true,
    }));

  layers.value = [canvasOption, ...options];
});

const layerToUrl = async (index: number, fileName: string) => {
  const localPath = await getPNG(index, fileName);
  const file = await getFile(localPath!);
  const res = await upload(file);
  return res.url;
};

// const handleChange = async (value: string | number) => {
// loading.value = true;
// selectValue.value = value;
// if (typeof value === 'string') {
//   fileUrl.value = value;
//   loading.value = false;
//   return;
// }
// const index = Number(value);
// const [err, url] = await to(layerToUrl(index, 'exported_layer.png'));
// loading.value = false;
// if (err) {
//   console.error('导出图层失败:', err);
//   alert('导出图层失败');
//   return;
// }
// fileUrl.value = url!;
// };

watch(
  () => selectValue.value,
  async value => {
    loading.value = true;
    if (typeof value === 'string') {
      fileUrl.value = value;
      loading.value = false;
      return;
    }
    const index = Number(value);
    const [err, url] = await to(layerToUrl(index, 'exported_layer.png'));
    loading.value = false;
    if (err) {
      console.error('导出图层失败:', err);
      alert('导出图层失败');
      return;
    }
    fileUrl.value = url!;
  }
);

const filename = ref('');

const onUploadRequest = async (options: any) => {
  loading.value = true;
  const file = options.file;
  filename.value = file.name;
  const [, res] = await to(upload(file));
  loading.value = false;
  console.log(res);
  return res;
};

const clearUploadedImages = () => {
  // 清除已上传的图片缓存
};

const deleteFile = () => {
  fileUrl.value = '';
  selectValue.value = '';
};

// 暴露清除缓存的方法
defineExpose({
  clearUploadedImages,
});
</script>

<template>
  <!-- form[field.name] -->
  <template v-if="!fileUrl && selectValue === ''">
    <Select
      v-model="selectValue"
      :options="layers"
      class="flex-1"
      size="medium"
      :disabled="false"
      placeholder="请选择图层..."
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
  </template>

  <template v-else>
    <div
      v-loading="loading"
      class="relative h-8 bg-fill-1 flex-center group bg-white min-w-10"
    >
      <Image
        v-if="fileUrl"
        :key="fileUrl"
        style="border: 0.5px solid #fff; background-color: #fff"
        :src="fileUrl"
        fit="scale-down"
        class="!h-7"
      />

      <div
        class="absolute -right-2 -top-2 hidden group-hover:block cursor-pointer"
        @click="deleteFile"
      >
        <Icon name="Closed" />
      </div>
    </div>
  </template>
</template>
