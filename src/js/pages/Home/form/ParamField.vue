<script lang="ts" setup>
import { Select, Slider, Switch } from '@/components/form';

import FormItem from '../components/FormItem.vue';

type Props = {
  label: string;
  tooltip?: string;
  error?: string;

  field: {
    name: string;
    type: string;
    min_value?: number;
    max_value?: number;
    choices?: string[];
  };
};

withDefaults(defineProps<Props>(), {});

const modelValue = defineModel<any>('modelValue', {
  //  modelValue?: string | null;
  //  type:
  default: null,
});
</script>

<template>
  <FormItem :label="label" icon="Question" :tooltip="tooltip" :error="error">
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
      <Switch v-model="modelValue" />
    </template>
  </FormItem>
</template>
