<script lang="ts" setup>
import { Image } from '@/components';
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { vLoading } from '@/components/loading';
import { BASE_API_URL } from '@/constants';
import { getArtboardToPNG, getLayers } from '@/ipc';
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
  // Object.assign(form, { [fieldName]: file.response?.data?.url });
  fileUrl.value = file.response?.data?.url || file.url;
};

const errorMes = ref();
const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  errorMes.value = error;
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};
// [ { "index": 0, "name": "文本", "visible": true, "locked": false, "typename": "Layer" }, { "index": 1, "name": "T 恤缩览图", "visible": true, "locked": false, "typename": "Layer" }, { "index": 2, "name": "图稿", "visible": true, "locked": false, "typename": "Layer" }, { "index": 3, "name": "参考线", "visible": true, "locked": false, "typename": "Layer" } ]

const layers = ref<any[]>([]);

onMounted(async () => {
  const _layers = await getLayers();
  console.log('Layers:', layers);
  layers.value = _layers
    .filter(layer => layer.visible)
    .map(layer => ({
      label: layer.name,
      value: layer.index,
    }));
});

const temp = ref();

const layerToUrl = async (index: number, fileName: string) => {
  const localPath = await getArtboardToPNG(index, fileName);
  const file = await getFile(localPath!);
  const res = await upload(file);
  return res.url;
};

const handleChange = async (value: string | number) => {
  loading.value = true;
  const index = Number(value);
  temp.value = index;
  const [err, url] = await to(layerToUrl(index, 'exported_layer.png'));
  loading.value = false;
  if (err) {
    console.error('导出图层失败:', err);
    alert('导出图层失败');
    return;
  }
  fileUrl.value = url!;
};

const onUploadRequest = async (options: any) => {
  loading.value = true;
  const file = options.file;
  const [, res] = await to(upload(file));
  loading.value = false;
  return res;
};
</script>

<template>
  <FormItem :label="label" icon="Question" :tooltip="tooltip" :error="error">
    <!-- form[field.name] -->
    <Select
      :options="layers"
      class="flex-1"
      size="medium"
      :disabled="false"
      placeholder="请选择图层..."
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
