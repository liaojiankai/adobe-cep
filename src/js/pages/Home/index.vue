<script setup lang="ts">
import Schema from 'async-validator';
import dayjs from 'dayjs';

import { Icon, Image } from '@/components';
import { Empty } from '@/components/business';
import { Select, Slider, Switch, Upload } from '@/components/form';
import { UploadFile } from '@/components/form/upload.vue';
import Skeleton from '@/components/skeleton.vue';
import { BASE_API_URL } from '@/constants';
import { createPrediction, queryModels } from '@/services/model_server';
import { useTaskStore } from '@/stores';
import { getToken } from '@/utils/auth';
import { combineURLs } from '@/utils/util';

import FormItem from './components/FormItem.vue';
import XImage from './components/Image.vue';
import Popover from './components/Popover.vue';

type Options = {
  value: any;
  label: string;
  [key: string]: any;
};

const taskStore = useTaskStore();
const { queues } = storeToRefs(taskStore);

const isLoading = ref(false);
const models = ref<Options[]>([]);
const expand = ref(false);
const popoverRef = ref<InstanceType<typeof Popover> | null>(null);

const form = ref<Record<string, any> & { model_id: string }>({
  model_id: 'gpt-image-1-generation',
});

const curFields: ComputedRef<any> = computed(() => {
  if (!models.value?.length) return {};
  const data = models.value.find(item => item.value === form.value.model_id);
  return data;
});

watch(
  () => curFields.value,
  row => {
    const _copy = Object.assign({}, form.value);
    form.value = {
      model_id: _copy.model_id,
    };
    row?.files?.forEach((item: any) => {
      if (item.min_value && item.max_value) {
        console.log('item.name: ', item.name, item.max_value);
        form.value[item.name] = item.max_value;
      } else if (item.choices?.length) {
        form.value[item.name] = item.choices[0];
      } else {
        form.value[item.name] = item.value;
      }
    });
    curFields.value?.prompts?.forEach((item: any) => {
      if (item.min_value && item.max_value) {
        console.log('item.name: ', item.name, item.max_value);
        form.value[item.name] = item.max_value;
      } else if (item.choices?.length) {
        form.value[item.name] = item.choices[0];
      } else {
        form.value[item.name] = item.value;
      }
    });
    curFields.value?.params?.forEach((item: any) => {
      if (item.min_value && item.max_value) {
        console.log('item.name: ', item.name, item.max_value);
        form.value[item.name] = item.max_value;
      } else if (item.choices?.length) {
        form.value[item.name] = item.choices[0];
      } else {
        form.value[item.name] = item.value;
      }
    });
  }
);

onMounted(() => {
  // Fetch models when the component is mounted
  queryModels().then(res => {
    models.value =
      res.items
        .map((item: any) => ({
          ...item,
          label: item.name.zh,
          value: item.model_id,
        }))
        .filter((item: any) => item.value) || [];

    // !todo
    // form.model_id = models.value?.[0]?.value || null;
  });
});

const handleUpload = (files: File[]) => {
  console.log('开始上传文件:', files);
};

const handleUploadSuccess = (file: UploadFile, fieldName: string) => {
  Object.assign(form, { [fieldName]: file.response?.data?.url });
};

const handleUploadError = (file: any, error: Error) => {
  console.error('文件上传失败:', file, error);
  alert(`文件 ${file.name} 上传失败: ${error.message}`);
};

const check = async (data: Record<string, any>) => {
  return new Promise(resolve => {
    const descriptor: Record<string, any> = {};
    curFields.value?.files?.forEach((item: any) => {
      descriptor[item.name] = {
        required: true,
        message: `${item.rename} is required`,
      };
    });
    curFields.value?.prompts?.forEach((item: any) => {
      descriptor[item.name] = {
        required: true,
        message: `${item.rename} is required`,
      };
    });
    curFields.value?.params?.forEach((item: any) => {
      descriptor[item.name] = {
        required: true,
        message: `${item.rename} is required`,
      };
    });

    const validator = new Schema(descriptor);
    validator.validate(data, (errors, fields) => {
      if (errors) {
        const result: Record<string, any> = {};
        Object.keys(fields).forEach(key => {
          result[key] = fields[key][0].message;
        });
        resolve(result);
      } else {
        resolve(null);
      }
    });
  });
};

const errors = ref<Record<string, any>>({});

const hasSeed = computed(() => {
  return curFields.value?.params?.some((item: any) => item.name === 'seed');
});

const onSubmit = async () => {
  errors.value = {};
  const params = popoverRef.value?.getData();
  // const data: any = { ...params, ...toRaw(form.value) };
  const data = toRaw(form.value);
  if (hasSeed.value) {
    data.seed = params?.seed;
  }

  const err = await check(data);
  console.log(err);
  if (err) {
    errors.value = err;
    return;
  }

  const model_id = data.model_id;
  const current = models.value.filter(item => item.value === model_id);
  const label = current[0].label;
  const createdAt = dayjs().format('YYYY-MM-DD HH:mm:ss');
  const res = await createPrediction({ input: data });

  taskStore.push({
    id: res.prediction_id,
    label,
    createdAt,
    state: 'queued',
    prompt: data.prompt || '',
    seed: data.seed ?? (params?.seed || 0),
    result: [],
  });

  // const res = await createPrediction({ input: data });
  // console.log(res);

  // const taskId = res.prediction_id;

  // task.addTask(taskId);
};
</script>

<template>
  <div class="p-5 max-w-3xl mx-auto">
    <FormItem label="模1型1" icon="Question">
      <Select
        v-model="form.model_id"
        :options="models"
        placeholder="请选择模型"
      />
    </FormItem>

    <div :key="form.model_id || Date.now()" style="min-height: 200px">
      <!-- files -->
      <template v-for="field in curFields?.files" :key="field.name">
        <FormItem
          :label="field.rename"
          icon="Question"
          :tooltip="field.description.zh"
          :error="errors[field.name]"
        >
          <!-- form[field.name] -->
          <Select
            v-model="form[field.name]"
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
            @upload-success="file => handleUploadSuccess(file, field.name)"
            @upload-error="handleUploadError"
          >
          </Upload>
        </FormItem>
        <div class="h-[126px] bg-fill-1 flex-center mb-2">
          <Image
            v-if="form[field.name]"
            :key="form[field.name]"
            :src="form[field.name]"
            fit="scale-down"
            class="h-[100px]"
          />
        </div>
      </template>
      <!-- files -->

      <!-- prompts -->
      <template v-for="field in curFields?.prompts" :key="field.name">
        <FormItem :label="field.rename" :error="errors[field.name]">
          <textarea
            :id="field.name"
            v-model="form[field.name]"
            :placeholder="field.description.zh"
            class="input-base bg-fill-2 rounded-sm w-full px-3 py-2 min-h-[100px]"
          />
        </FormItem>
      </template>
      <!-- prompts -->

      <!-- params -->
      <template v-for="field in curFields?.params || []" :key="field.name">
        <FormItem
          :label="field.rename"
          icon="Question"
          :tooltip="field.description.zh"
          :error="errors[field.name]"
        >
          <template v-if="['int', 'float'].includes(field.type)">
            <Slider
              v-model="form[field.name]"
              :min="field.min_value || 0"
              :max="field.max_value || 10"
              show-max
              :step="field.max_value === 1 ? 0.01 : 1"
            />
          </template>

          <template
            v-else-if="field.type === 'string' && Array.isArray(field.choices)"
          >
            <Select
              v-model="form[field.name]"
              size="medium"
              :disabled="false"
              :options="
                field.choices.map((item: string) => ({
                  label: item,
                  value: item,
                }))
              "
              placeholder="请选择..."
            />
          </template>

          <template v-else-if="field.type === 'bool'">
            <Switch v-model="form[field.name]" />
          </template>
        </FormItem>
      </template>
      <!-- params -->

      <div
        v-if="
          curFields?.advanced_files?.length ||
          curFields?.advanced_prompts?.length ||
          curFields?.advanced_params?.length
        "
        class="relative pb-6 mb-1"
        style="box-sizing: content-box"
        :class="[!expand ? 'h-0 overflow-hidden' : '']"
      >
        <div
          class="z-50 absolute bottom-0 h-6 pb-1 flex items-center justify-center bg-background w-full text-center text-text-1"
        >
          <div
            class="cursor-pointer"
            :class="{ 'rotate-180': expand }"
            @click="expand = !expand"
          >
            <Icon name="Down2" />
          </div>
        </div>
        <div class="h-[1px] w-full bg-fill-2 mb-2"></div>
        <!-- advanced_files -->
        <template v-for="field in curFields?.advanced_files" :key="field.name">
          <FormItem
            :label="field.rename"
            icon="Question"
            :tooltip="field.description.zh"
          >
            <Select
              v-model="form[field.name]"
              :options="[]"
              class="flex-1"
              size="medium"
              :disabled="false"
              placeholder="请选择生成图层..."
            />
            <Upload style="flex: 0 0 90px" @upload="handleUpload">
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
            </Upload>
          </FormItem>
          <div class="h-[126px] bg-fill-1 flex-center mb-2">
            <Image :src="form[field.name]" fit="scale-down" class="h-[100px]" />
          </div>
        </template>
        <!-- advanced_files -->

        <!-- advanced_prompts -->
        <template
          v-for="field in curFields?.advanced_prompts"
          :key="field.name"
        >
          <FormItem :label="field.rename">
            <textarea
              :id="field.name"
              v-model="form[field.name]"
              :placeholder="field.description.zh"
              class="input-base bg-fill-2 rounded-sm w-full px-3 py-2 min-h-[100px]"
            />
          </FormItem>
        </template>
        <!-- advanced_prompts -->

        <!-- advanced_params -->
        <template
          v-for="field in curFields?.advanced_params || []"
          :key="field.name"
        >
          <FormItem
            :label="field.rename"
            icon="Question"
            :tooltip="field.description.zh"
          >
            <template v-if="['int', 'float'].includes(field.type)">
              <Slider
                v-model="form[field.name]"
                :max="field.max_value"
                show-max
                :step="field.max_value === 1 ? 0.01 : 1"
              />
            </template>

            <template
              v-else-if="
                field.type === 'string' && Array.isArray(field.choices)
              "
            >
              <Select
                v-model="form[field.name]"
                size="medium"
                :disabled="false"
                :options="
                  field.choices.map((item: string) => ({
                    label: item,
                    value: item,
                  }))
                "
                placeholder="请选择..."
              />
            </template>
          </FormItem>
        </template>
        <!-- advanced_params -->
      </div>
    </div>

    <!-- 按键 -->
    <div class="flex gap-3 items-center">
      <button
        class="btn-primary flex-1 gap-2 h-10"
        :class="{
          'opacity-80 cursor-not-allowed': isLoading,
        }"
        :disabled="isLoading"
        @click="onSubmit"
      >
        <Icon name="Magic" />
        <span>生成</span>
      </button>

      <Popover
        ref="popoverRef"
        :has-seed="curFields?.params?.some((item: any) => item.name === 'seed')"
      >
        <div class="btn-primary size-9 rounded-full !bg-fill-4">
          <Icon name="Down" class="size-5" />
        </div>
      </Popover>

      <div class="flex items-center gap-2">
        <div class="size-3 rounded-full bg-brand-3"></div>
        <div class="flex gap-1">
          <span>0</span>
          <span>/</span>
          <span>{{ 0 + queues.length }}</span>
        </div>
      </div>
    </div>
  </div>
  <!-- 按键 -->

  <div class="border border-solid border-fill-1 w-full"></div>

  <!-- 结果 -->
  <div class="p-4 max-w-3xl mx-auto">
    <div v-if="!queues?.length" class="flex items-center justify-center">
      <Empty />
    </div>

    <template v-else>
      <div
        v-for="item in queues.filter(item => item.state !== 'queued')"
        :key="item.id"
      >
        <div class="py-2">
          {{ item.createdAt }} - {{ item.label }} - {{ item.state }}
        </div>
        <Skeleton v-if="!item.result?.length" style="width: 100px"></Skeleton>
        <div class="flex flex-row items-center gap-2 overflow-x-auto">
          <template v-for="(pic, idx) in item.result" :key="idx">
            <XImage :src="pic" :item="item" />
            <!-- <div class="relative group">
              <Image :src="pic" fit="fill" class="!w-[140px]" />
              <div class="hidden group-hover:block">
                <div
                  class="absolute bottom-1.5 right-1.5 w-full flex justify-end gap-1.5"
                >
                  <div
                    class="flex-center gap-1 bg-fill-4 w-16 px-2 py-1 rounded-xs cursor-pointer"
                    @click="handleUseImageInApp(pic)"
                  >
                    <Icon name="Gou" /> <span>应用</span>
                  </div>
                  <HoverCard v-model:open="">
                    <div
                      class="flex-center gap-1 bg-fill-4 py-1 w-6 rounded-xs cursor-pointer"
                    >
                      <Icon name="More" />
                    </div>
                  </HoverCard>
                </div>
              </div>
            </div> -->
          </template>
        </div>
      </div>
    </template>
  </div>
  <!-- 结果 -->
</template>
