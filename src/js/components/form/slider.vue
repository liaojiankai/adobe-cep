<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

interface Props {
  modelValue?: number;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  label?: string;
  showTooltip?: boolean;
  showMin?: boolean;
  showMax?: boolean;
}

// interface Emits {
//   (e: 'update:modelValue', value: number): void;
// }

const sliderValue = defineModel('modelValue', {
  type: Number,
  default: 0,
  // default: () => props.min,
});

const props = withDefaults(defineProps<Props>(), {
  min: 0,
  max: 100,
  step: 1,
  disabled: false,
  label: '',
  showTooltip: false,
  showMin: false,
  showMax: false,
});

onMounted(() => {
  console.log('Mounted slider with value:', sliderValue.value);
  if (!sliderValue.value) {
    sliderValue.value = props.min || 0;
  }
});

// const emit = defineEmits<Emits>();

const isDragging = ref(false);
const showTooltipValue = ref(false);

const percentage = computed(() => {
  return (
    Math.min((sliderValue.value - props.min) / (props.max - props.min), 1) * 100
  );
});

const handleInput = (event: Event) => {
  if (!props.disabled) {
    const target = event.target as HTMLInputElement;
    sliderValue.value = Number(target.value);
    // emit('update:modelValue', Number(target.value));
  }
};

const handleMouseDown = () => {
  if (!props.disabled) {
    isDragging.value = true;
    if (!props.showTooltip) {
      showTooltipValue.value = true;
    }
  }
};

const handleMouseUp = () => {
  isDragging.value = false;
  if (!props.showTooltip) {
    showTooltipValue.value = false;
  }
};

const handleMouseEnter = () => {
  if (!props.showTooltip && !props.disabled) {
    showTooltipValue.value = true;
  }
};

const handleMouseLeave = () => {
  if (!props.showTooltip && !isDragging.value) {
    showTooltipValue.value = false;
  }
};
</script>

<template>
  <div
    class="full-size flex-center py-2"
    :class="{ 'opacity-50 pointer-events-none': disabled }"
  >
    <span v-if="showMin" class="text-tertiary select-none text-sm px-2">
      {{ min }}
    </span>
    <div
      class="relative w-full flex flex-col justify-center px-2"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
    >
      <!-- 滑块轨道 -->
      <div class="relative overflow-visible slider-track">
        <!-- 进度条 -->
        <div
          class="absolute top-0 left-0 h-full slider-progress"
          :class="{
            'slider-progress-disabled': disabled,
            'slider-progress-normal': !disabled,
          }"
          :style="{ width: percentage + '%' }"
        ></div>

        <!-- 输入控制 -->
        <input
          type="range"
          :min="min"
          :max="max"
          :step="step"
          :value="sliderValue"
          :disabled="disabled"
          class="absolute opacity-0 cursor-pointer slider-input z-20"
          :class="{ 'cursor-not-allowed': disabled }"
          @input="handleInput"
          @mousedown="handleMouseDown"
          @mouseup="handleMouseUp"
        />

        <!-- 滑块圆点 -->
        <div
          class="absolute rounded-full pointer-events-none slider-thumb z-10"
          :class="{
            'slider-thumb-disabled': disabled,
            'slider-thumb-dragging': isDragging,
          }"
          :style="{ left: percentage + '%' }"
        >
          <!-- Tooltip -->
          <div
            v-if="showTooltip || showTooltipValue"
            class="absolute -top-2.5 left-1/2 text-primary whitespace-nowrap pointer-events-none text-sm font-medium slider-tooltip z-30"
            :class="{
              'opacity-100': showTooltip || (!showTooltip && showTooltipValue),
              'opacity-0': !showTooltip && !showTooltipValue,
            }"
            :style="{ transform: 'translateX(-50%) translateY(-100%)' }"
          >
            {{ sliderValue }}
            <!-- 箭头 -->
            <div
              class="absolute top-full left-1/2 slider-tooltip-arrow"
              style="transform: translateX(-50%)"
            ></div>
          </div>
        </div>
      </div>
    </div>
    <span v-if="showMax" class="text-text-2 select-none text-sm px-2">
      {{ max }}
    </span>
  </div>
</template>

<style>
.slider-track {
  height: var(--space-75);
  background: var(--fill-4);
  border-radius: var(--radius-xs);
}

.slider-progress {
  border-radius: var(--radius-xs);
  transition: width var(--transition-fast) ease;
}

.slider-progress-normal {
  background: var(--brand-1);
}

.slider-progress-disabled {
  background: var(--fill-5);
}

.slider-input {
  top: calc(-1 * var(--space-150));
  left: calc(-1 * var(--space-100));
  width: calc(100% + var(--space-200));
  height: var(--space-400);
}

.slider-thumb {
  width: var(--space-200);
  height: var(--space-200);
  top: 50%;
  transform: translateX(-50%) translateY(-50%);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
  transition: all var(--transition-fast) ease;
  background: #ffffff;
}

.slider-thumb-disabled {
  background: var(--fill-5);
}

.slider-thumb-dragging {
  transform: translateX(-50%) translateY(-50%) scale(1.2);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.slider-tooltip {
  padding: var(--space-50) var(--space-100);
  border-radius: var(--radius-xs);
  background: var(--fill-2);
}

.slider-tooltip-always {
  top: calc(-1 * var(--space-150));
}

.slider-tooltip-hover {
  top: calc(-1 * var(--space-400));
  transition: opacity var(--transition-base) ease;
}

.slider-tooltip-arrow {
  border: 6px solid transparent;
  border-top-color: var(--fill-2);
  margin-top: -1px;
}
</style>
