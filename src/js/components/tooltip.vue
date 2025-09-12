<script setup lang="ts">
import {
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from 'reka-ui';

type Props = {
  content?: string;
};

withDefaults(defineProps<Props>(), {});
</script>

<template>
  <TooltipProvider>
    <TooltipRoot>
      <TooltipTrigger class="cursor-default truncate" as="div">
        <slot />
      </TooltipTrigger>
      <TooltipPortal>
        <TooltipContent
          class="z-[999] bg-white text-[#222] text-xs px-1 py-0.5 rounded-sm"
          :side-offset="5"
        >
          <div v-if="content">{{ content }}</div>
          <slot name="content"></slot>
          <!-- <TooltipArrow
            class="fill-white stroke-gray-200"
            :width="12"
            :height="6"
          /> -->
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </TooltipProvider>
</template>
