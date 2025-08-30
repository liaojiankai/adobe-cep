<script lang="ts" setup>
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { BASE_API_URL } from '@/constants';
import { getToken } from '@/utils/auth';
import { combineURLs } from '@/utils/util';

type Props = {};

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

const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};
</script>

<template>
  <!-- form[field.name] -->
  <Select
    v-model="fileUrl"
    :options="[]"
    class="flex-1"
    size="medium"
    :disabled="false"
    placeholder="请选择主图图层..."
  />
  <Upload
    style="flex: 0 0 90px"
    :action="combineURLs(BASE_API_URL, '/private/uploads')"
    :headers="{ token: getToken() }"
    @upload-success="file => handleUploadSuccess(file)"
    @upload-error="handleUploadError"
  >
  </Upload>
</template>
