<script lang="ts" setup>
import { CheckboxIndicator, CheckboxRoot } from 'reka-ui';

import { Icon } from '@/components';

const value = defineModel('modelValue', {
  type: Boolean,
  default: false,
});
</script>

<template>
  <label class="flex flex-row gap-4 items-center">
    <CheckboxRoot
      v-model="value"
      class="rounded-xs flex h-4 w-4 appearance-none items-center justify-center bg-white shadow-sm"
    >
      <CheckboxIndicator
        class="bg-text-1 h-full w-full rounded-xs flex items-center justify-center"
      >
        <Icon name="Check" />
      </CheckboxIndicator>
    </CheckboxRoot>
  </label>
</template>
