<script lang="ts" setup>
import { Icon, Image } from '@/components';
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { vLoading } from '@/components/loading';
import { useLayerOptions } from '@/composables';
import { BASE_API_URL, isCEPEnvironment } from '@/constants';
import { getPNG } from '@/ipc';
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

const { layerOptions, addTemplateOptions, removeTemplateOptions, updateLayer } =
  useLayerOptions();

const fileUrl = defineModel('modelValue', {
  //  modelValue?: string | null;
  //  type:
  type: String,
  default: '',
  // 'https://antaai.oss-cn-hangzhou.aliyuncs.com/upload/W2024121278/2025-09-01/95352f33-e0ef-4d6f-bb5d-4fabdd27d56e.png',
});

// let temp = false;
// watch(
//   () => layerOptions.value,
//   val => {
//     if (temp) {
//       return;
//     }
//     if (selectValue.value === '') {
//       selectValue.value = val[0].value;
//     }
//   }
// );

onMounted(() => {
  if (isCEPEnvironment) {
    selectValue.value = '当前画布';
  }
});

const loading = ref(false);
const selectValue = ref<any>('');

const handleUploadSuccess = (file: UploadFile) => {
  // Object.assign(form, { [fieldName]: file.response?.data?.url });
  const url = file.response?.data?.url || file.url;

  fileUrl.value = url;
  // const options = layers.value
  addTemplateOptions({ label: filename.value, value: url });

  selectValue.value = url;
};

const errorMes = ref();
const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  errorMes.value = error;
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};
// [ { "index": 0, "name": "文本", "visible": true, "locked": false, "typename": "Layer" }, { "index": 1, "name": "T 恤缩览图", "visible": true, "locked": false, "typename": "Layer" }, { "index": 2, "name": "图稿", "visible": true, "locked": false, "typename": "Layer" }, { "index": 3, "name": "参考线", "visible": true, "locked": false, "typename": "Layer" } ]

const layerToUrl = async (index: number, fileName: string) => {
  const localPath = await getPNG(index, fileName);

  const file = await getFile(localPath!);
  const res = await upload(file);
  return res.url;
};

const handleChange = async (value: string | number) => {
  if (!isCEPEnvironment) return;
  const _value = value === '当前画布' ? -1 : value;

  loading.value = true;
  if (typeof _value === 'string') {
    fileUrl.value = _value;
    loading.value = false;
    return;
  }
  const index = Number(_value);
  const [err, url] = await to(layerToUrl(index, 'exported_layer.png'));
  loading.value = false;
  if (err) {
    console.error('导出图层失败:', err);
    return;
  }
  fileUrl.value = url!;
};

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

const fileList = ref([]);
const deleteFile = () => {
  if (
    typeof selectValue.value === 'string' &&
    selectValue.value !== '当前画布'
  ) {
    removeTemplateOptions(selectValue.value);
    fileList.value = [];
  }
  fileUrl.value = '';
  selectValue.value = '';
};

const handleVisibleChange = () => {
  updateLayer();
};

// 暴露清除缓存的方法
defineExpose({
  clearUploadedImages,
});
</script>

<template>
  <FormItem :label="label" icon="Question" :tooltip="tooltip" :error="error">
    <!-- form[field.name] -->
    <Select
      v-model="selectValue"
      :options="layerOptions"
      class="flex-1"
      size="medium"
      :disabled="false"
      placeholder="请选择图层..."
      @change="handleChange"
      @visible-change="handleVisibleChange"
    />
    <Upload
      v-model:file-list="fileList"
      style="flex: 0 0 90px"
      :action="combineURLs(BASE_API_URL, '/private/uploads')"
      :headers="{ token: getToken() }"
      :http-request="onUploadRequest"
      @upload-success="file => handleUploadSuccess(file)"
      @upload-error="handleUploadError"
    >
    </Upload>
  </FormItem>

  <div v-loading="loading" class="h-[84px] bg-fill-1 flex-center mb-3">
    <div v-if="fileUrl" class="relative group">
      <Image
        :key="fileUrl"
        style="background-color: #fff"
        :src="fileUrl"
        fit="scale-down"
        class="!h-18"
      />
      <div
        class="absolute -right-2.5 -top-2.5 hidden group-hover:block cursor-pointer"
        @click="deleteFile"
      >
        <div class="size-5 rounded-full bg-fill-2 flex-center">
          <Icon name="Closed" class="size-[10px]" />
        </div>
      </div>
    </div>
  </div>
</template>
