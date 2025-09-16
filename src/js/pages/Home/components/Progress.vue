<script setup lang="ts">
import { ProgressIndicator, ProgressRoot } from 'reka-ui';
import { onBeforeUnmount, onMounted, ref } from 'vue';

const progressValue = ref(1);
const timer = ref();

type Props = {
  predictTime?: number; // 预测时间（秒）
};

const props = withDefaults(defineProps<Props>(), {
  predictTime: 60, // 预测时间
});

// 根据预测时间计算进度增长参数
const calculateProgressParams = (predictTime: number) => {
  // 目标进度98%，总共需要增长97%（从1%到98%）
  const targetProgress = 97;
  // 更新间隔（毫秒）- 根据预测时间调整，但保持在合理范围内
  const updateInterval = Math.max(
    500,
    Math.min(2000, (predictTime * 1000) / 80)
  );
  // 每次增长的平均值 - 确保在预测时间内达到目标进度
  const avgIncrement = targetProgress / ((predictTime * 1000) / updateInterval);

  return { updateInterval, avgIncrement };
};

onMounted(() => {
  const { updateInterval, avgIncrement } = calculateProgressParams(
    props.predictTime
  );

  timer.value = setInterval(() => {
    if (progressValue.value > 98) {
      return;
    }
    // 添加随机性，但围绕计算出的平均增长值波动
    const randomFactor = 0.5 + Math.random(); // 0.5 到 1.5 之间的随机因子
    progressValue.value = progressValue.value + avgIncrement * randomFactor;
  }, updateInterval);
});

const start = () => {
  progressValue.value = 0;
  clearTimeout(timer.value);

  const { updateInterval, avgIncrement } = calculateProgressParams(
    props.predictTime
  );

  timer.value = setInterval(() => {
    if (progressValue.value > 98) {
      return;
    }

    // 使用计算出的增长值，并添加随机性
    const randomFactor = 0.8 + Math.random() * 0.4; // 0.8 到 1.2 之间
    progressValue.value = progressValue.value + avgIncrement * randomFactor;
  }, updateInterval * 0.6); // start模式下更快一些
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
