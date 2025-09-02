<script lang="ts" setup>
import { Icon } from '@/components';
defineOptions({
  name: 'AtEmpty',
});
</script>

<template>
  <div
    class="flex items-center flex-col justify-center gap-3 h-[100px] rounded-sm w-[144px] border-[1.5px] border-dashed border-line-4"
  >
    <Icon name="MagicGray" class="size-8" />
    <span class="text-[#808080]">
      <slot> 暂无生成内容 </slot>
    </span>
  </div>
</template>
