<script setup lang="ts">
import Schema from 'async-validator';
import dayjs from 'dayjs';

import { Icon } from '@/components';
import { Empty } from '@/components/business';
import { Select } from '@/components/form';
import { vLoading } from '@/components/loading';
import Skeleton from '@/components/skeleton.vue';
import { queryModels } from '@/services/model_server';
import { useAuthStore, useTaskStore } from '@/stores';
import { generateRequestId } from '@/utils';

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

const isLoading = ref(false);
const models = ref<Options[]>([]);
const expand = ref(false);
const popoverRef = ref<InstanceType<typeof Popover> | null>(null);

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
    errors.value = err;
    return;
  }

  const model_id = data.model_id;
  const current = models.value.filter(item => item.value === model_id);
  const label = current[0].label;
  const createdAt = dayjs().format('YYYY-MM-DD HH:mm:ss');
  // const res = await createPrediction({ input: data });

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
  });

  // const res = await createPrediction({ input: data });
  // console.log(res);

  // const taskId = res.prediction_id;

  // task.addTask(taskId);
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
        <ParamField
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
          <span>{{ activeIndex || 0 }}</span>
          <span>/</span>
          <span>{{ 0 + total }}</span>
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
      <div v-for="item in queues" :key="item.id">
        <div class="py-2">{{ item.createdAt }} - {{ item.label }}</div>
        <Skeleton v-if="!item.result?.length" style="width: 100px"></Skeleton>
        <div class="flex flex-row items-center gap-2 overflow-x-auto">
          <template v-for="(pic, idx) in item.result" :key="idx">
            <XImage :src="pic" :item="item" />
          </template>
        </div>
      </div>
    </template>
  </div>
  <!-- 结果 -->
</template>
