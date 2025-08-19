<script setup lang="ts">
import {
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui';
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger class="" aria-label="Update dimensions">
      <slot></slot>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        side="bottom"
        prioritize-position
        :collision-padding="{ top: 10, right: 20 }"
        class="z-30 rounded-sm p-5 bg-fill-2 relative"
      >
        <div class="flex flex-col gap-2.5 text-text-1 text-base">
          <div>复制提示词</div>
          <div>复制种子值</div>
          <div>保存图片</div>
          <div>打开文件夹</div>
        </div>

        <PopoverArrow class="fill-fill-2 stroke-fill-2" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style lang="scss" scoped></style>
