<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';

interface Props {
  src?: string;
  alt?: string;
  width?: string | number;
  height?: string | number;
  placeholder?: string;
  fallback?: string;
  fit?: 'contain' | 'cover' | 'fill' | 'none' | 'scale-down';
  lazy?: boolean;
  loading?: boolean;
  radius?: 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  disabled?: boolean;
  preview?: boolean;
}

interface Emits {
  (e: 'load', event: Event): void;
  (e: 'error', event: Event): void;
  (e: 'click', event: MouseEvent): void;
}

const props = withDefaults(defineProps<Props>(), {
  src: '',
  alt: '',
  width: 'auto',
  height: 'auto',
  placeholder: '',
  fallback: '',
  fit: 'cover',
  lazy: true,
  loading: false,
  radius: 'none',
  disabled: false,
  preview: false,
});

const emit = defineEmits<Emits>();

const imageRef = ref<HTMLImageElement>();
const isLoading = ref(false);
const hasError = ref(false);
const isLoaded = ref(false);
const showPreview = ref(false);

const imageStyle = computed(() => {
  const style: Record<string, string> = {
    objectFit: props.fit,
  };

  // 只有当明确设置了尺寸时才应用，否则让CSS处理
  if (props.width !== 'auto') {
    style.width =
      typeof props.width === 'number' ? `${props.width}px` : props.width;
  }

  if (props.height !== 'auto') {
    style.height =
      typeof props.height === 'number' ? `${props.height}px` : props.height;
  }

  return style;
});

const radiusClass = computed(() => {
  const radiusMap = {
    none: '',
    xs: 'rounded-xs',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  };
  return radiusMap[props.radius];
});

const fitClass = computed(() => {
  return `image-fit-${props.fit}`;
});

const currentSrc = computed(() => {
  if (hasError.value && props.fallback) {
    return props.fallback;
  }
  return props.src;
});

const handleLoad = (event: Event) => {
  isLoading.value = false;
  isLoaded.value = true;
  hasError.value = false;
  emit('load', event);
};

const handleError = (event: Event) => {
  isLoading.value = false;
  hasError.value = true;
  emit('error', event);
};

const handleClick = (event: MouseEvent) => {
  if (!props.disabled) {
    emit('click', event);
    if (props.preview) {
      showPreview.value = true;
    }
  }
};

const closePreview = () => {
  showPreview.value = false;
};

const setupLazyLoading = () => {
  if (!props.lazy || !imageRef.value) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          if (props.src && !img.src) {
            isLoading.value = true;
            img.src = props.src;
          }
          observer.unobserve(img);
        }
      });
    },
    { threshold: 0.1 }
  );

  observer.observe(imageRef.value);
};

watch(
  () => props.src,
  () => {
    hasError.value = false;
    isLoaded.value = false;
    if (props.src) {
      isLoading.value = true;
      // 如果是懒加载且图片已经在DOM中，重新设置src
      if (props.lazy && imageRef.value) {
        imageRef.value.src = '';
        nextTick(() => {
          setupLazyLoading();
        });
      }
    }
  }
);

onMounted(() => {
  if (props.lazy) {
    // 懒加载时也需要显示占位符
    if (props.src) {
      isLoading.value = true;
    }
    // 使用 nextTick 确保 imageRef 已经被设置
    nextTick(() => {
      setupLazyLoading();
    });
  } else if (props.src) {
    isLoading.value = true;
  }
});
</script>

<template>
  <div
    class="relative inline-block image-container"
    :class="{
      'opacity-50 cursor-not-allowed': disabled,
      'cursor-pointer': preview && !disabled,
      [radiusClass]: true,
      [fitClass]: true,
    }"
  >
    <!-- 图片 - 始终在DOM中用于懒加载观察 -->
    <img
      ref="imageRef"
      :src="lazy ? undefined : currentSrc"
      :alt="alt"
      :style="imageStyle"
      :class="[
        radiusClass,
        fitClass,
        {
          'cursor-pointer': preview && !disabled,
          'opacity-0': !isLoaded && !hasError,
          'opacity-100': isLoaded || hasError,
        },
      ]"
      class="image-element"
      @load="handleLoad"
      @error="handleError"
      @click="handleClick"
    />

    <!-- 占位符 - 绝对定位覆盖 -->
    <div
      v-if="!isLoaded && !hasError && (isLoading || props.loading)"
      class="absolute inset-0 flex items-center justify-center bg-fill-3 image-placeholder"
      :class="radiusClass"
    >
      <div v-if="placeholder" class="text-tertiary text-sm">
        {{ placeholder }}
      </div>
      <div v-else class="image-loading-spinner"></div>
    </div>

    <!-- 错误状态 - 绝对定位覆盖 -->
    <div
      v-if="hasError && !fallback"
      class="absolute inset-0 flex items-center justify-center bg-fill-3 text-tertiary image-error"
      :class="radiusClass"
    >
      <svg
        class="w-6 h-6"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    </div>

    <!-- 预览遮罩 -->
    <div
      v-if="showPreview"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75 image-preview-overlay"
      @click="closePreview"
    >
      <div class="relative max-w-4xl max-h-full p-4">
        <img
          :src="currentSrc"
          :alt="alt"
          class="max-w-full max-h-full object-contain"
        />
        <button
          class="absolute top-2 right-2 text-white hover:text-gray-300 image-preview-close"
          @click="closePreview"
        >
          <svg
            class="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<style>
.image-container {
  overflow: hidden;
  display: inline-block;
  max-width: 100%;
  max-height: 100%;
}

/* 针对scale-down和none模式，容器需要更灵活 */
.image-container.image-fit-scale-down,
.image-container.image-fit-none {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.image-element {
  display: block;
  max-width: 100%;
  max-height: 100%;
  transition:
    opacity var(--transition-base) ease,
    transform var(--transition-fast) ease;
}

/* 针对不同 object-fit 模式的尺寸策略 */
.image-fit-contain,
.image-fit-cover,
.image-fit-fill {
  width: 100%;
  height: 100%;
}

.image-fit-scale-down,
.image-fit-none {
  width: auto;
  height: auto;
  /* 确保即使是 auto 尺寸也不会超出容器 */
  max-width: 100%;
  max-height: 100%;
}

/* 默认行为（当没有明确指定fit时） */
.image-element:not([class*='image-fit-']) {
  width: 100%;
  height: auto;
}

.image-element:hover {
  transform: scale(1.02);
}

/* 占位符和错误状态样式 - 使用绝对定位覆盖 */
.image-placeholder,
.image-error {
  transition: opacity var(--transition-base) ease;
}

.image-loading-spinner {
  width: 20px;
  height: 20px;
  border: 2px solid var(--fill-5);
  border-top: 2px solid var(--brand-1);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.image-preview-overlay {
  backdrop-filter: blur(4px);
}

.image-preview-close {
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  padding: 8px;
  transition: background-color var(--transition-fast) ease;
}

.image-preview-close:hover {
  background: rgba(0, 0, 0, 0.7);
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
