<script setup lang="ts">
import {
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastViewport,
} from 'reka-ui';

import { type ToastType, useToast } from '../composables/hooks/use-toast';

const { toasts, removeToast } = useToast();

const getToastStyles = (type: ToastType) => {
  const baseStyles = 'px-3 py-2  rounded-md';

  const typeStyles = {
    success: 'border-green-200 bg-green-50',
    error: 'border-red-200 bg-red-50',
    warning: 'border-yellow-200 bg-yellow-50',
    info: 'border-blue-200 bg-blue-50',
  };

  return `${baseStyles} ${typeStyles[type]}`;
};

const getDescriptionStyles = (type: ToastType) => {
  const baseStyles = '[grid-area:_description] m-0 text-xs leading-[1.3]';

  const typeStyles = {
    success: 'text-green-700',
    error: 'text-red-700',
    warning: 'text-yellow-700',
    info: 'text-blue-700',
  };

  return `${baseStyles} ${typeStyles[type]}`;
};
</script>

<template>
  <ToastProvider>
    <ToastRoot
      v-for="toast in toasts"
      :key="toast.id"
      :open="true"
      :duration="toast.duration"
      :class="getToastStyles(toast.type)"
      @update:open="open => !open && removeToast(toast.id)"
      @click="removeToast(toast.id)"
    >
      <ToastDescription
        :class="getDescriptionStyles(toast.type)"
        class="[grid-area:_description] m-0 text-slate11 text-xs leading-[1.3]"
      >
        {{ toast.message }}
      </ToastDescription>
    </ToastRoot>

    <ToastViewport
      class="fixed top-6 left-1/2 transform -translate-x-1/2 flex flex-col m-0 list-none z-[2147483647] outline-none"
    />
  </ToastProvider>
</template>
