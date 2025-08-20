<script lang="ts" setup>
import { Image } from '@/components';
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { BASE_API_URL } from '@/constants';
import { getArtboardToPNG, getLayers } from '@/ipc';
import { getFile } from '@/services/file';
import { upload } from '@/services/model_server';
import { getToken } from '@/utils/auth';
import { combineURLs } from '@/utils/util';

import FormItem from './FormItem.vue';

type Props = {
  label: string;
  tooltip?: string;
  errors?: string;
};

withDefaults(defineProps<Props>(), {});

const fileUrl = defineModel('modelValue', {
  //  modelValue?: string | null;
  //  type:
  type: String,
  default: null,
});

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
  const index = Number(value);
  temp.value = index;
  const url = await layerToUrl(index, 'exported_layer.png');
  fileUrl.value = url!;
};

const onUploadRequest = (options: any) => {
  const file = options.file;
  return upload(file);
};
</script>

<template>
  {{ errorMes }}
  <FormItem :label="label" icon="Question" :tooltip="tooltip" :error="errors">
    <!-- form[field.name] -->
    <Select
      :options="layers"
      class="flex-1"
      size="medium"
      :disabled="false"
      placeholder="请选择生成图层..."
      @on-change="handleChange"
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
  <div class="h-[126px] bg-fill-1 flex-center mb-2">
    <Image
      v-if="fileUrl"
      :key="fileUrl"
      :src="fileUrl"
      fit="scale-down"
      class="!h-[100px]"
    />
  </div>
</template>
