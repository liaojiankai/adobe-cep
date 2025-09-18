<script lang="ts" setup>
import { Icon } from '@/components';
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { vLoading } from '@/components/loading';
import { useLayerOptions } from '@/composables';
import { BASE_API_URL } from '@/constants';
import { getPNG } from '@/ipc';
import { getFile } from '@/services/file';
import { upload } from '@/services/model_server';
import { combineURLs, getToken, to } from '@/utils';

type Props = {};

withDefaults(defineProps<Props>(), {});

const { layerOptions, addTemplateOptions, removeTemplateOptions, updateLayer } =
  useLayerOptions();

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

  addTemplateOptions({ label: filename.value, value: url });
  selectValue.value = url;
};

const errorMes = ref();
const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  errorMes.value = error;
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};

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
    const _value = value === '当前画布' ? -1 : value;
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
  if (
    typeof selectValue.value === 'string' &&
    selectValue.value !== '当前画布'
  ) {
    removeTemplateOptions(selectValue.value);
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
  <!-- form[field.name] -->
  <template v-if="!fileUrl && selectValue === ''">
    <Select
      v-model="selectValue"
      :options="layerOptions"
      class="flex-1"
      size="medium"
      :disabled="false"
      placeholder="请选择图层..."
      @visible-change="handleVisibleChange"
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
      class="relative bg-fill-1 flex-center group bg-white"
    >
      <img
        v-if="fileUrl"
        :key="fileUrl"
        :src="fileUrl"
        fit="scale-down"
        class="h-8 border border-spacing-0.5 bg-white"
      />

      <div
        class="absolute -right-2 -top-2 hidden group-hover:block cursor-pointer"
        @click="deleteFile"
      >
        <div class="size-4 rounded-full bg-fill-2 flex-center">
          <Icon name="Closed" class="w-[10px] h-[10px]" />
        </div>
      </div>
    </div>
  </template>
</template>
