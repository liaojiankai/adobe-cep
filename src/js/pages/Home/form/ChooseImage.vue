<script lang="ts" setup>
import { Image } from '@/components';
import { Select, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import { BASE_API_URL } from '@/constants';
import { getToken } from '@/utils/auth';
import { combineURLs } from '@/utils/util';

import FormItem from '../components/FormItem.vue';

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

const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};
</script>

<template>
  <FormItem :label="label" icon="Question" :tooltip="tooltip" :error="errors">
    <!-- form[field.name] -->
    <Select
      v-model="fileUrl"
      :options="[]"
      class="flex-1"
      size="medium"
      :disabled="false"
      placeholder="请选择生成图层..."
    />
    <Upload
      style="flex: 0 0 90px"
      :action="combineURLs(BASE_API_URL, '/private/uploads')"
      :headers="{ token: getToken() }"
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
