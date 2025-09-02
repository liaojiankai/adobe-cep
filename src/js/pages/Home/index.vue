<script setup lang="ts">
import Schema from 'async-validator';
import dayjs from 'dayjs';

import { Icon } from '@/components';
import { Empty } from '@/components/business';
import { Select } from '@/components/form';
import { createPrediction, queryModels } from '@/services/model_server';
import { useAuthStore, useTaskStore } from '@/stores';
import { generateRequestId, to } from '@/utils';

import ChooseImage from './components/ChooseImage.vue';
import XImage from './components/Image.vue';
import ImageLoading from './components/ImageLoading.vue';
import Popover from './components/Popover.vue';
import Progress from './components/Progress.vue';
import ParamField from './form/ParamField.vue';

type Options = {
  value: any;
  label: string;
  [key: string]: any;
};

const taskStore = useTaskStore();
const authStore = useAuthStore();

const { role } = storeToRefs(authStore);
const { queues, pos } = storeToRefs(taskStore);

// const total = computed(() => {
//   return queues.value.filter(item => item.state !== 'succeeded').length;
// });
// const activeIndex = computed(() => {
//   return queues.value.filter(item => item.state === 'running').length;
// });

const isGenerating = ref(false);
const models = ref<Options[]>([]);
const expand = ref(false);
const popoverRef = ref<InstanceType<typeof Popover> | null>(null);

const form = ref<Record<string, any> & { model_id: string }>({
  model_id: '',
});
const isLoading = ref(false);
const closedLoading = () => {
  setTimeout(() => {
    isLoading.value = false;
  }, 1000);
};
// 'gpt-image-1-generation'
const curFields: ComputedRef<any> = computed(() => {
  if (!models.value?.length) return {};
  const data = models.value.find(item => item.value === form.value.model_id);
  return data;
});

const isRunning = computed(() => {
  return queues.value.filter(item => item.state === 'running')?.length;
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

const check = async (data: Record<string, any>) => {
  return new Promise(resolve => {
    const descriptor: Record<string, any> = {};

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

const handleModelChange = () => {
  errors.value = {};
};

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

  if (err) {
    return;
  }
  isLoading.value = true;

  const requestCount = params?.requestCount || 1;

  const model_id = data.model_id;
  const current = models.value.filter(item => item.value === model_id);
  const label = current[0].label;
  const createdAt = dayjs().format('YYYY-MM-DD HH:mm:ss');
  const res = await createPrediction({ input: data });
  console.log('res: ', res);

  await to(
    taskStore.push({
      // id: res.prediction_id,
      label,
      createdAt,
      state: 'queued',
      prompt: data.prompt || '',
      seed: data.seed ?? (params?.seed || 0),
      result: [],
      reqData: data,
      uid: generateRequestId(),
      index: 0,
      max: requestCount,
    })
  );
  closedLoading();
};

const loading = ref(false);
onMounted(() => {
  loading.value = true;
  queryModels({ exact_categories: role.value })
    .then(res => {
      models.value =
        res.items
          .map((item: any) => ({
            ...item,
            label: item.name.zh,
            value: item.model_id,
          }))
          .filter((item: any) => item.value) || [];

      // !todo
      form.value.model_id = models.value?.[4]?.value || null;
    })
    .finally(() => {
      loading.value = false;
    });
});
</script>

<template>
  <div class="workflow-container">
    <!-- 工作流配置参数区域 - 固定，不滚动 -->
    <div class="workflow-config-section">
      <div class="p-5 max-w-3xl mx-auto">
        <div class="flex items-center gap-2 mb-3">
          <div
            class="flex gap-1.5 h-8 w-[62px] rounded-sm items-center justify-center"
            style="border: 1.2px solid var(--line-2)"
          >
            <Icon name="Group" class="w-3 h-3" />
            <Icon name="Down" class="w-4 h-4" />
          </div>
          <Select
            v-model="form.model_id"
            :options="models"
            placeholder="请选择模型"
            @change="handleModelChange"
          >
            <template #prepend>
              <Icon
                name="Doc"
                style="
                  width: 12px;
                  height: 12px;
                  margin-left: -8px;
                  margin-right: 8px;
                "
              />
            </template>
          </Select>
        </div>

        <div :key="form.model_id || Date.now()">
          <!-- params -->
          <template v-for="field in curFields?.params || []" :key="field.name">
            <!-- 图片字段特殊处理 -->
            <ChooseImage
              v-if="field.type === 'image'"
              v-model="form[field.name]"
              :label="field.rename"
              :tooltip="field.description.zh"
              :error="errors[field.name]"
            />
            <!-- 其他字段使用ParamField -->
            <ParamField
              v-else
              v-model="form[field.name]"
              :form="form"
              :field="field"
              :label="field.rename"
              :tooltip="field.description.zh"
              :error="errors[field.name]"
            />
          </template>
          <!-- params -->

          <div
            v-if="curFields?.advanced_params?.length"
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
            <template
              v-for="field in curFields?.advanced_params || []"
              :key="field.name"
            >
              <ParamField
                v-model="form[field.name]"
                :form="form"
                :field="field"
                :label="field.rename"
                :tooltip="field.description.zh"
                :error="errors[field.name]"
              />
            </template>
          </div>
        </div>

        <!-- 按键 -->
        <div class="flex gap-3 items-center">
          <button
            class="btn-primary flex-1 gap-2 h-10 rounded-[60px] bg-[#2680EC]"
            :class="{
              'opacity-80 cursor-not-allowed': isLoading || !!isRunning,
            }"
            :disabled="isLoading || !!isRunning"
            @click="onSubmit"
          >
            <Icon name="Magic" />
            <span>{{ isLoading ? '生图中' : '生成' }}</span>
          </button>

          <Popover
            ref="popoverRef"
            :has-seed="
              curFields?.params?.some((item: any) => item.name === 'seed')
            "
          >
            <div
              class="bg-fill-3 size-9 rounded-full border !border-line-2 flex-center"
            >
              <Icon name="Down" class="size-5" />
            </div>
          </Popover>

          <div class="flex items-center gap-2">
            <div class="size-3 rounded-full bg-brand-3"></div>
            <div class="flex gap-1">
              <span>{{ pos.position || 0 }}</span>
              <span>/</span>
              <span>{{ 0 + pos.total }}</span>
            </div>
          </div>
        </div>
        <Progress
          v-if="queues.filter(item => item.state === 'running').length"
          :key="queues.filter(item => item.state === 'running')[0].uid"
        />
      </div>
    </div>

    <!-- 分隔线 -->
    <div class="border-solid border-fill-1 w-full"></div>

    <!-- 工作流生成结果区域 - 可滚动 -->
    <div class="workflow-results-section">
      <div class="p-4 max-w-3xl mx-auto">
        <div v-if="!queues?.length" class="flex items-center justify-center">
          <Empty />
        </div>

        <template v-else>
          <div
            v-for="item in queues.filter(item => item.state != 'queued')"
            :key="item.id"
          >
            <div class="py-2 flex justify-between">
              <span> {{ item.createdAt }} - {{ item.label }} </span>
              <span class="text-sm text-text-2 mb-2 ml-4">
                <template v-if="item.state === 'queued'">
                  队列中等待生图
                </template>
                <template v-if="item.state === 'running'">
                  <template v-if="item.max && item.max > 1">
                    生成进度：{{ item.index || 0 }} / {{ item.max }}
                  </template>
                </template>
                <!-- <template v-if="item.state === 'succeeded'"> 已完成 </template> -->
              </span>
            </div>
            <div class="flex flex-wrap gap-2">
              <template v-for="(pic, idx) in item.result" :key="idx">
                <div
                  v-if="pic === 'failed'"
                  class="bg-[#f5f7fa] text-[#000] w-[120px] h-20 flex items-center justify-center rounded-xs"
                >
                  FAILED
                </div>
                <XImage v-else :src="pic" :item="item" />
              </template>
              <ImageLoading
                v-if="
                  item.max - 1 != item.index ||
                  (item.max === 1 && !item.result?.length)
                "
              />
            </div>

            <!-- 多次请求的进度条显示 -->
            <!-- <div v-if="item.max && item.index === 0" class="mb-4">
              <div class="text-sm text-text-2 mb-2">生成进度：</div>
              <div>
                <ProgressBar
                  :label="`第${(item.index || 0) + 1}/${item.max}次请求`"
                  :progress="99"
                  :status="'running'"
                />
                {{ item }}
                <div class="flex gap-2 flex-wrap">
                  <template v-for="(pic, idx) in item.result" :key="idx">
                    <XImage :src="pic" :item="item" />
                  </template>
                </div>
              </div>
            </div> -->

            <!-- 结果显示 -->
            <div class="flex flex-row items-center gap-2 overflow-x-auto"></div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 主容器 - 使用flex布局 */
.workflow-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

/* 工作流配置参数区域 - 固定，不滚动 */
.workflow-config-section {
  flex-shrink: 0; /* 不收缩 */
  background: var(--background);
  z-index: 10;
  border-bottom: 1px solid var(--fill-1);
  /* 确保配置区域有足够的高度，防止内容被截断 */
  min-height: fit-content;
  /* 添加底部边距，确保与结果区域有足够间距 */
  margin-bottom: 0;
}

/* 工作流生成结果区域 - 可滚动 */
.workflow-results-section {
  /* 使用flex布局，让结果区域占据剩余空间 */
  flex: 1;
  /* 设置最小高度，确保有足够的滚动空间 */
  min-height: 0; /* 允许收缩 */
  overflow-y: auto;
  overflow-x: hidden;
  /* 防止水平滚动 */
  max-width: 100%;
  /* 确保结果区域在配置区域下方 */
  position: relative;
}

/* 自定义滚动条样式 */
.workflow-results-section::-webkit-scrollbar {
  width: 6px;
}

.workflow-results-section::-webkit-scrollbar-track {
  background: var(--fill-2);
  border-radius: 3px;
}

.workflow-results-section::-webkit-scrollbar-thumb {
  background: var(--fill-3);
  border-radius: 3px;
}

.workflow-results-section::-webkit-scrollbar-thumb:hover {
  background: var(--fill-4);
}

/* 确保配置区域内容不会被截断 */
.workflow-config-section .p-5 {
  padding-bottom: 1rem;
}

/* 结果区域内容间距 */
.workflow-results-section .p-4 {
  padding-top: 1rem;
}

/* 防止整个页面滚动 */
:deep(body) {
  overflow: hidden;
}

/* 确保分隔线样式正确 */
.border {
  border-color: var(--fill-1);
  border-width: 1px;
  border-style: solid;
}
</style>
