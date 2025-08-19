<script lang="ts" setup>
import { Icon } from '@/components';
defineOptions({
  name: 'AtEmpty',
});
</script>

<template>
  <div
    class="flex items-center flex-col justify-center gap-6 h-[180px] w-[216px] border-[2px] border-dashed border-line-4"
  >
    <Icon name="MagicGray" class="!size-10" />
    <span class="text-text-4">
      <slot> 暂无生成内容 </slot>
    </span>
  </div>
</template>
