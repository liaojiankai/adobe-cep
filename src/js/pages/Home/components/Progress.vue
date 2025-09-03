<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui';
import { onBeforeUnmount, onMounted, ref } from 'vue';

const progressValue = ref(0);
const timer = ref();

onMounted(() => {
  timer.value = setInterval(() => {
    if (progressValue.value > 98) {
      return;
    }

    progressValue.value = progressValue.value + 1;
  }, 1000);
});

const start = () => {
  progressValue.value = 0;
  clearTimeout(timer.value);
  timer.value = setInterval(() => {
    if (progressValue.value > 98) {
      return;
    }

    progressValue.value = progressValue.value + 1;
  }, 1000);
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
  <div class="flex items-center gap-2">
    <ProgressRoot
      v-model="progressValue"
      class="rounded-full bg-slate-300 relative h-1 w-full overflow-hidden border border-muted"
    >
      <ProgressIndicator
        class="indicator rounded-full block relative w-full h-full bg-[#2680ec]"
        :style="`transform: translateX(-${100 - progressValue}%)`"
      />
    </ProgressRoot>
    <!-- <div>{{ progressValue }}%</div> -->
  </div>
</template>
