<script setup lang="ts">
import {
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui';
import { useTemplateRef } from 'vue';

import { useClickOutside } from '../composables';

type Props = {
  side?: 'bottom' | 'top' | 'right' | 'left';
};

withDefaults(defineProps<Props>(), {});

const target = useTemplateRef<HTMLElement>('target');
const open = defineModel('open', {
  type: Boolean,
  default: false,
});
useClickOutside(target, () => {
  if (open.value) {
    open.value = false;
  }
});
</script>

<template>
  <div id="popover-target" ref="target">
    <PopoverRoot v-model:open="open">
      <PopoverTrigger>
        <slot name="trigger"></slot>
      </PopoverTrigger>
      <PopoverPortal to="#popover-target">
        <PopoverContent :side="side" prioritize-position>
          <slot />
          <PopoverArrow class="fill-fill-3 stroke-fill-3" />
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  </div>
</template>

<style></style>
