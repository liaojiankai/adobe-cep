<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { type Toast, type ToastType } from '../composables/hooks/use-toast';

interface Props {
  toast: Toast;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  close: [id: string];
}>();

const visible = ref(false);

const getToastStyles = (type: ToastType) => {
  const baseStyles =
    'px-4 py-2 rounded-md cursor-pointer shadow-lg border transition-all duration-300 transform';

  const typeStyles = {
    success: 'border-green-200 bg-green-50 text-green-800',
    error: 'border-red-200 bg-red-50 text-red-800',
    warning: 'border-yellow-200 bg-yellow-50 text-yellow-800',
    info: 'border-blue-200 bg-blue-50 text-blue-800',
  };

  const animationClass = visible.value
    ? 'translate-x-0 opacity-100'
    : 'translate-x-full opacity-0';

  return `${baseStyles} ${typeStyles[type]} ${animationClass}`;
};

const handleClose = () => {
  visible.value = false;
  setTimeout(() => {
    emit('close', props.toast.id);
  }, 300); // 等待动画完成
};

onMounted(() => {
  // 让Toast滑入
  setTimeout(() => {
    visible.value = true;
  }, 10);
});
</script>

<template>
  <div :class="getToastStyles(props.toast.type)" @click="handleClose">
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium flex-1">
        {{ props.toast.message }}
      </span>
    </div>
  </div>
</template>
