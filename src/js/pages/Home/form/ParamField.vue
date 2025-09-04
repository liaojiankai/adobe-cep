<script lang="ts" setup>
import { Select, Slider, Switch } from '@/components/form';

import ChooseImage from '../components/ChooseImage.vue';
import FormItem from '../components/FormItem.vue';
import ReferImage from './ReferImage.vue';

type Props = {
  label: string;
  tooltip?: string;
  error?: string;
  form: Record<string, any>;

  field: {
    name: string;
    type: string;
    min_value?: number;
    max_value?: number;
    choices?: string[];
    visibility?: { controller_name: string; has_value: boolean }[];
    [key: string]: any;
  };
};

const props = withDefaults(defineProps<Props>(), {});

const modelValue = defineModel<any>('modelValue', {
  //  modelValue?: string | null;
  //  type:
  default: null,
});

const visible = computed(() => {
  if (props.field.name === 'seed') {
    return false;
  }
  const visibility = props.field.visibility;
  if (!visibility || !visibility.length) {
    return true;
  }

  return visibility.some(v => {
    const cur = props.form[v.controller_name];
    if (v.has_value) {
      return !!cur;
    } else {
      return !cur;
    }
  });
});
</script>

<template>
  <div v-if="visible">
    <!-- 主图选择组件 -->

    <template v-if="field.type === 'image' && field.name === 'origin_image'">
      <ChooseImage
        v-model="modelValue"
        :label="label"
        :tooltip="tooltip"
        :error="error"
      />
    </template>

    <template v-else-if="field.type === 'prompt'">
      <div class="mb-2 pt-1">
        <textarea
          :id="field.name"
          v-model="modelValue"
          :placeholder="label"
          class="input-base bg-fill-2 rounded-sm w-full px-3 py-2 min-h-[20px]"
        />
        <div v-if="error" class="pl-[120px] pb-2 text-error">
          {{ error }}
        </div>
      </div>
    </template>

    <template v-else>
      <FormItem
        :label="label"
        icon="Question"
        :tooltip="tooltip"
        :error="error"
      >
        <template v-if="field.type === 'image'">
          <ReferImage v-model="modelValue" />
        </template>
        <template v-if="['int', 'float'].includes(field.type)">
          <Slider
            v-model="modelValue"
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
            v-model="modelValue"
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
          <div class="h-8 flex items-center">
            <Switch v-model="modelValue" />
          </div>
        </template>

        <!-- <template v-else-if="field.type === 'prompt'">
          <textarea
            :id="field.name"
            v-model="modelValue"
            :placeholder="field.description.zh"
            class="input-base bg-fill-2 rounded-sm w-full px-3 py-2 min-h-[100px]"
          />
        </template> -->
        <template v-else-if="field.type === 'string'">
          <input
            :id="field.name"
            v-model="modelValue"
            :placeholder="field.description.zh"
            class="input-base bg-fill-2 rounded-sm w-full px-3 py-2"
          />
        </template>
      </FormItem>
    </template>
  </div>
</template>
