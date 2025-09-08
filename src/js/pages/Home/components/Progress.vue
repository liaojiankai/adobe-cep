<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui';
import { onBeforeUnmount, onMounted, ref } from 'vue';

const progressValue = ref(1);
const timer = ref();

onMounted(() => {
  timer.value = setInterval(() => {
    if (progressValue.value > 98) {
      return;
    }
    progressValue.value = progressValue.value + Math.random();
  }, 1200);
});

const start = () => {
  progressValue.value = 0;
  clearTimeout(timer.value);
  timer.value = setInterval(() => {
    if (progressValue.value > 98) {
      return;
    }

    progressValue.value =
      progressValue.value + Math.floor(Math.random() * 10 + 1) / 10;
  }, 500);
};

const complete = (call: () => void) => {
  if (timer.value) {
    clearTimeout(timer.value);
    progressValue.value = 1000;
  }
  setTimeout(() => {
    call();
  }, 300);
};

onBeforeUnmount(() => {
  progressValue.value = 0;
  clearTimeout(timer.value);
});

defineExpose({
  start,
  complete,
});
</script>

<template>
  <div class="flex items-center mb-2">
    <div class="relative w-full">
      <ProgressRoot
        v-model="progressValue"
        class="rounded-full bg-[#252525] relative h-1 w-full overflow-hidden border border-muted flex"
      >
        <ProgressIndicator
          class="indicator rounded-full block relative w-full h-full bg-[#2680ec] transition-transform overflow-hidden duration-[660ms] ease-[cubic-bezier(0.65, 0, 0.35, 1)] after:animate-progress after:content-[''] after:absolute after:inset-0 after:bg-[linear-gradient(-45deg,_rgba(255,255,255,0.2)_25%,_transparent_25%,_transparent_50%,_rgba(255,255,255,0.2)_50%,_rgba(255,255,255,0.2)_75%,_transparent_75%,_transparent)] after:bg-[length:10px_10px]"
          :style="`transform: translateX(-${100 - progressValue}%)`"
        />
      </ProgressRoot>
      <div
        class="h-5 rounded-md bg-[#2680EC] w-[38px] text-xs flex-center z-10 absolute -top-2 duration-[660ms] ease-[cubic-bezier(0.65, 0, 0.35, 1)]"
        :style="`left: calc(${progressValue}% + 4px)`"
      >
        {{ progressValue.toFixed(1) }}%
      </div>
    </div>
    <div class="w-[38px] h-1 bg-[#252525]"></div>
  </div>
</template>
