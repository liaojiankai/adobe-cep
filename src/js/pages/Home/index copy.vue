<script setup lang="ts">
import Schema from 'async-validator';
import dayjs from 'dayjs';

import { Icon } from '@/components';
import { Empty } from '@/components/business';
import { ProgressBar, Select } from '@/components/form';
import { vLoading } from '@/components/loading';
import Skeleton from '@/components/skeleton.vue';
import {
  createPrediction,
  getPrediction,
  queryModels,
} from '@/services/model_server';
import { useAuthStore, useTaskStore } from '@/stores';
import { generateRequestId, generateSeed } from '@/utils';

import ChooseImage from './components/ChooseImage.vue';
import FormItem from './components/FormItem.vue';
import XImage from './components/Image.vue';
import Popover from './components/Popover.vue';
import ParamField from './form/ParamField.vue';

type Options = {
  value: any;
  label: string;
  [key: string]: any;
};

const taskStore = useTaskStore();
const authStore = useAuthStore();

const { role } = storeToRefs(authStore);
const { queues } = storeToRefs(taskStore);

const total = computed(() => {
  return queues.value.filter(item => item.state !== 'succeeded').length;
});
const activeIndex = computed(() => {
  return queues.value.filter(item => item.state === 'running').length;
});

// 获取当前正在进行的多次请求任务的状态
const currentMultiRequestTask = computed(() => {
  return queues.value.find(
    task => task.isMultiRequest && ['queued', 'running'].includes(task.state)
  );
});

// 根据任务状态获取按钮显示文本
const buttonText = computed(() => {
  if (isGenerating.value) {
    const task = currentMultiRequestTask.value;
    if (task) {
      if (task.state === 'queued') {
        return '排队中';
      } else if (task.state === 'running') {
        return '生成中';
      }
    }
    return '生成中...';
  }
  return '生成';
});

const isLoading = ref(false);
const isGenerating = ref(false);
const models = ref<Options[]>([]);
const expand = ref(false);
const popoverRef = ref<InstanceType<typeof Popover> | null>(null);
const chooseImageRefs = ref<
  Record<string, InstanceType<typeof ChooseImage> | null>
>({});

const form = ref<Record<string, any> & { model_id: string }>({
  model_id: '',
});
// 'gpt-image-1-generation'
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

  // 清除所有上传图片的缓存
  Object.values(chooseImageRefs.value).forEach(ref => {
    if (ref) {
      ref.clearUploadedImages();
    }
  });
};

const hasSeed = computed(() => {
  return curFields.value?.params?.some((item: any) => item.name === 'seed');
});

const onSubmit = async () => {
  if (isGenerating.value) return;

  errors.value = {};
  const params = popoverRef.value?.getData();
  const data = toRaw(form.value);

  const err = await check(data);

  if (err) {
    errors.value = err;
    return;
  }

  const requestCount = params?.requestCount || 1;
  isGenerating.value = true;

  try {
    // 创建主任务，用于显示所有结果
    const model_id = data.model_id;
    const current = models.value.filter(item => item.value === model_id);
    const label = current[0].label;
    const createdAt = dayjs().format('YYYY-MM-DD HH:mm:ss');
    const mainTaskUid = generateRequestId();

    // 先创建主任务，但不添加到轮询池中
    const mainTask = {
      label: `${label} (${requestCount}次生成)`,
      createdAt,
      state: 'queued' as const,
      prompt: data.prompt || '',
      seed: params?.seed || 0,
      result: [] as string[],
      reqData: data,
      uid: mainTaskUid,
      id: mainTaskUid, // 使用uid作为id
      isMultiRequest: true,
      totalRequests: requestCount,
      completedRequests: 0,
      // 简化的进度信息，只显示当前请求
      progress: {
        currentRequest: 0,
        currentProgress: 0,
        currentStatus: 'pending' as
          | 'pending'
          | 'running'
          | 'succeeded'
          | 'failed',
        startTime: 0,
      },
    };

    // 直接添加到队列中，不通过taskStore.push
    queues.value = [mainTask, ...queues.value];

    // 更新主任务状态为running，表示开始处理
    const currentMainTask = queues.value.find(task => task.uid === mainTaskUid);
    if (currentMainTask) {
      currentMainTask.state = 'running';
    }

    // 串行发送请求
    for (let i = 0; i < requestCount; i++) {
      console.log(`开始第${i + 1}次请求...`);

      // 更新当前请求索引和状态，重置进度条
      const currentMainTask = queues.value.find(
        task => task.uid === mainTaskUid
      );
      if (currentMainTask && currentMainTask.progress) {
        currentMainTask.progress.currentRequest = i;
        currentMainTask.progress.currentProgress = 0;
        currentMainTask.progress.currentStatus = 'running';
        currentMainTask.progress.startTime = Date.now();
        console.log(`开始第${i + 1}次请求，进度条重置为0%`);
      }

      const currentData = { ...data };

      // 处理种子值递增
      if (hasSeed.value) {
        if (params?.seed !== undefined) {
          // 使用固定种子值递增
          currentData.seed = params.seed + i;
          console.log(`第${i + 1}次请求，固定种子值: ${currentData.seed}`);
        } else {
          // 使用随机种子值递增
          const baseSeed = generateSeed();
          currentData.seed = baseSeed + i;
          console.log(`第${i + 1}次请求，随机种子值: ${currentData.seed}`);
        }
      }

      // 检查是否所有请求都已完成（可能因为500错误而跳过）
      if (
        currentMainTask &&
        currentMainTask.completedRequests >= requestCount
      ) {
        console.log('所有请求已完成，跳出循环');
        break;
      }

      // 发送单个请求
      let res;
      try {
        res = await createPrediction({ input: currentData });
      } catch (error: any) {
        console.log(`第${i + 1}次请求发送失败:`, error);

        // 处理500错误或其他API错误
        if (error?.response?.status === 500 || error?.code === 500) {
          console.log(`第${i + 1}次请求返回500错误，跳过并继续下一个请求`);

          // 更新进度状态为失败
          const currentMainTask = queues.value.find(
            task => task.uid === mainTaskUid
          );
          if (currentMainTask && currentMainTask.progress) {
            currentMainTask.progress.currentStatus = 'failed';
            currentMainTask.progress.currentProgress = 100;
          }

          // 增加完成计数
          if (currentMainTask) {
            currentMainTask.completedRequests =
              (currentMainTask.completedRequests || 0) + 1;
            console.log(
              `第${i + 1}次请求跳过，当前完成: ${currentMainTask.completedRequests}/${requestCount}`
            );

            // 如果所有请求都完成了，更新状态
            if (currentMainTask.completedRequests >= requestCount) {
              currentMainTask.state = 'succeeded';
              console.log('所有请求完成，主任务状态更新为succeeded');
            }
          }

          continue; // 跳过当前请求，继续下一个
        } else {
          // 其他错误，抛出异常
          throw error;
        }
      }

      const taskId = res.prediction_id;
      console.log(`第${i + 1}次请求已发送，taskId: ${taskId}`);

      // 启动进度条更新
      const startProgressUpdate = () => {
        const progressInterval = setInterval(() => {
          const task = queues.value.find(task => task.uid === mainTaskUid);
          if (task && task.progress) {
            const elapsed = Date.now() - task.progress.startTime;
            const maxTime = 30000; // 30秒

            if (task.progress.currentStatus === 'succeeded') {
              // 请求成功，快速完成进度条
              task.progress.currentProgress = 100;
              clearInterval(progressInterval);
            } else if (elapsed >= maxTime) {
              // 超过30秒，卡在90%
              task.progress.currentProgress = 90;
            } else {
              // 正常进度，0-90%
              task.progress.currentProgress = Math.min(
                (elapsed / maxTime) * 90,
                90
              );
            }
          }
        }, 100);

        return progressInterval;
      };

      const progressInterval = startProgressUpdate();

      // 等待结果
      let result;
      do {
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
          result = await getPrediction(taskId);
          console.log(`第${i + 1}次请求状态: ${result.status}`);
        } catch (error: any) {
          console.log(`第${i + 1}次请求查询失败:`, error);

          // 处理500错误
          if (error?.response?.status === 500 || error?.code === 500) {
            console.log(
              `第${i + 1}次请求查询返回500错误，跳过并继续下一个请求`
            );

            // 停止进度条更新
            clearInterval(progressInterval);

            // 更新进度状态为失败
            const currentMainTask = queues.value.find(
              task => task.uid === mainTaskUid
            );
            if (currentMainTask && currentMainTask.progress) {
              currentMainTask.progress.currentStatus = 'failed';
              currentMainTask.progress.currentProgress = 100;
            }

            // 增加完成计数
            if (currentMainTask) {
              currentMainTask.completedRequests =
                (currentMainTask.completedRequests || 0) + 1;
              console.log(
                `第${i + 1}次请求跳过，当前完成: ${currentMainTask.completedRequests}/${requestCount}`
              );

              // 如果所有请求都完成了，更新状态
              if (currentMainTask.completedRequests >= requestCount) {
                currentMainTask.state = 'succeeded';
                console.log('所有请求完成，主任务状态更新为succeeded');
              }
            }

            continue; // 跳过当前请求，继续下一个
          } else {
            // 其他错误，抛出异常
            throw error;
          }
        }
      } while (result.status === 'queued' || result.status === 'running');

      // 停止进度条更新
      clearInterval(progressInterval);

      // 处理结果
      if (result.status === 'succeeded') {
        const currentMainTask = queues.value.find(
          task => task.uid === mainTaskUid
        );
        if (currentMainTask && result.output && Array.isArray(result.output)) {
          // 更新进度状态
          if (currentMainTask.progress) {
            currentMainTask.progress.currentStatus = 'succeeded';
            currentMainTask.progress.currentProgress = 100;
          }

          currentMainTask.result = [
            ...(currentMainTask.result || []),
            ...result.output,
          ];
          currentMainTask.completedRequests =
            (currentMainTask.completedRequests || 0) + 1;
          console.log(
            `第${i + 1}次请求完成，当前完成: ${currentMainTask.completedRequests}/${requestCount}`
          );

          // 如果所有请求都完成了，更新状态
          if (currentMainTask.completedRequests >= requestCount) {
            currentMainTask.state = 'succeeded';
            console.log('所有请求完成，主任务状态更新为succeeded');
          }
        }
      } else if (result.status === 'failed') {
        const currentMainTask = queues.value.find(
          task => task.uid === mainTaskUid
        );
        if (currentMainTask) {
          // 更新进度状态
          if (currentMainTask.progress) {
            currentMainTask.progress.currentStatus = 'failed';
            currentMainTask.progress.currentProgress = 100;
          }

          currentMainTask.completedRequests =
            (currentMainTask.completedRequests || 0) + 1;
          console.log(
            `第${i + 1}次请求失败，当前完成: ${currentMainTask.completedRequests}/${requestCount}`
          );
          if (currentMainTask.completedRequests >= requestCount) {
            currentMainTask.state = 'failed';
          }
        }
      }

      console.log(`第${i + 1}次请求处理完成`);
    }
  } finally {
    // 等待所有任务完成后重置状态
    const checkComplete = () => {
      const currentMainTask = queues.value.find(task => task.isMultiRequest);
      if (
        currentMainTask &&
        currentMainTask.completedRequests >= requestCount
      ) {
        isGenerating.value = false;
        console.log('生成完成，按钮状态重置');
      } else {
        setTimeout(checkComplete, 1000);
      }
    };
    checkComplete();
  }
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
      form.value.model_id = models.value?.[0]?.value || null;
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
      <div v-loading="isLoading" class="p-5 max-w-3xl mx-auto">
        <FormItem label="模型" icon="Question">
          <Select
            v-model="form.model_id"
            :options="models"
            placeholder="请选择模型"
            @change="handleModelChange"
          />
        </FormItem>

        <div :key="form.model_id || Date.now()" style="min-height: 200px">
          <!-- params -->
          <template v-for="field in curFields?.params || []" :key="field.name">
            <!-- 图片字段特殊处理 -->
            <ChooseImage
              v-if="field.type === 'image'"
              :ref="
                el => {
                  if (el) chooseImageRefs[field.name] = el;
                }
              "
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
            class="btn-primary flex-1 gap-2 h-10"
            :class="{
              'opacity-80 cursor-not-allowed': isLoading || isGenerating,
            }"
            :disabled="isLoading || isGenerating"
            @click="onSubmit"
          >
            <Icon name="Magic" />
            <span>{{ buttonText }}</span>
          </button>

          <Popover
            ref="popoverRef"
            :has-seed="
              curFields?.params?.some((item: any) => item.name === 'seed')
            "
          >
            <div class="btn-primary size-9 rounded-full !bg-fill-4">
              <Icon name="Down" class="size-5" />
            </div>
          </Popover>

          <div class="flex items-center gap-2">
            <div class="size-3 rounded-full bg-brand-3"></div>
            <div class="flex gap-1">
              <span>{{ activeIndex || 0 }}</span>
              <span>/</span>
              <span>{{ 0 + total }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分隔线 -->
    <div class="border border-solid border-fill-1 w-full"></div>

    <!-- 工作流生成结果区域 - 可滚动 -->
    <div class="workflow-results-section">
      <div class="p-4 max-w-3xl mx-auto">
        <div v-if="!queues?.length" class="flex items-center justify-center">
          <Empty />
        </div>

        <template v-else>
          <div v-for="item in queues" :key="item.id">
            <div class="py-2">{{ item.createdAt }} - {{ item.label }}</div>

            <!-- 多次请求的进度条显示 -->
            <div
              v-if="
                item.isMultiRequest && item.progress && item.state === 'running'
              "
              class="mb-4"
            >
              <div class="text-sm text-text-2 mb-2">生成进度：</div>
              <ProgressBar
                :label="`第${item.progress.currentRequest + 1}次请求`"
                :progress="item.progress.currentProgress"
                :status="item.progress.currentStatus"
              />
            </div>

            <!-- 结果显示 -->
            <Skeleton
              v-if="!item.result?.length"
              style="width: 100px"
            ></Skeleton>
            <div class="flex flex-row items-center gap-2 overflow-x-auto">
              <template v-for="(pic, idx) in item.result" :key="idx">
                <XImage :src="pic" :item="item" />
              </template>
            </div>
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
