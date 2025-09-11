<script setup lang="ts">
import {
  computed,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
  useAttrs,
  watch,
} from 'vue';

import Tooltip from './tooltip.vue';

// 禁用属性继承，手动控制 class 等属性的应用
defineOptions({
  inheritAttrs: false,
});

type Props = {
  /**
   * 要显示的文字内容
   */
  content?: string;
  /**
   * 是否禁用 tooltip 功能
   * @default false
   */
  disabled?: boolean;
  /**
   * 是否监听容器大小变化
   * @default true
   */
  checkResize?: boolean;
  /**
   * 传递给 tooltip 的额外属性
   */
  tooltipProps?: Record<string, any>;
  /**
   * 文字对齐方式
   */
  textAlign?: 'left' | 'center' | 'right';
};

const props = withDefaults(defineProps<Props>(), {
  maxLines: 1,
  disabled: false,
  checkResize: true,
  textAlign: 'left',
});

// 获取透传属性 (包括 class、style 等)
const attrs = useAttrs();

// 模板引用
const textRef = ref<HTMLElement>();
const isOverflow = ref(false);
const resizeObserver = ref<ResizeObserver>();

// 计算样式
const textStyle = computed(() => ({
  display: '-webkit-box' as const,
  WebkitBoxOrient: 'vertical' as const,
  overflow: 'hidden' as const,
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  wordBreak: 'break-word' as const,
  textAlign: props.textAlign,
  width: '100%',
}));

// 检测文字是否溢出
const checkOverflow = async () => {
  if (!textRef.value || props.disabled) {
    isOverflow.value = false;
    return;
  }

  await nextTick();

  const element = textRef.value;

  // 单行文本检测
  isOverflow.value = element.scrollWidth > element.clientWidth;
};

// 监听内容变化
watch(() => [props.content], checkOverflow, {
  immediate: true,
});

onMounted(() => {
  checkOverflow();

  // 设置 ResizeObserver 监听容器大小变化
  if (props.checkResize && textRef.value) {
    resizeObserver.value = new ResizeObserver(() => {
      checkOverflow();
    });
    resizeObserver.value.observe(textRef.value);
  }
});

onUnmounted(() => {
  if (resizeObserver.value) {
    resizeObserver.value.disconnect();
  }
});

// 获取显示的内容
const displayContent = computed(() => {
  if (props.content) return props.content;
  return textRef.value?.textContent || '';
});

// 是否应该显示 tooltip
const shouldShowTooltip = computed(() => {
  return !props.disabled && isOverflow.value && displayContent.value;
});
</script>

<template>
  <Tooltip
    v-if="shouldShowTooltip"
    :content="displayContent"
    v-bind="tooltipProps"
  >
    <div ref="textRef" :class="attrs.class" :style="textStyle">
      <slot>{{ content }}</slot>
    </div>
  </Tooltip>

  <!-- 不显示 tooltip 的情况 -->
  <div v-else ref="textRef" :class="attrs.class" :style="textStyle">
    <slot>{{ content }}</slot>
  </div>
</template>

<style scoped>
/* 确保多行文本的 -webkit-box 样式生效 */
.overflow-tooltip {
  word-break: break-word;
  overflow-wrap: break-word;
}
</style>
