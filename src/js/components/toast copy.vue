<script setup lang="ts">
import {
  ToastAction,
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

const getActionStyles = (type: ToastType) => {
  const baseStyles =
    'inline-flex items-center justify-center rounded-md font-medium text-xs px-[10px] leading-[25px] h-[25px] shadow-[inset_0_0_0_1px] focus:shadow-[0_0_0_2px]';

  const typeStyles = {
    success:
      'bg-green-100 text-green-800 shadow-green-300 hover:shadow-green-400 focus:shadow-green-500',
    error:
      'bg-red-100 text-red-800 shadow-red-300 hover:shadow-red-400 focus:shadow-red-500',
    warning:
      'bg-yellow-100 text-yellow-800 shadow-yellow-300 hover:shadow-yellow-400 focus:shadow-yellow-500',
    info: 'bg-blue-100 text-blue-800 shadow-blue-300 hover:shadow-blue-400 focus:shadow-blue-500',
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

      <ToastAction
        v-if="toast.action"
        class="[grid-area:_action]"
        as-child
        :alt-text="toast.action.label"
      >
        <button
          :class="getActionStyles(toast.type)"
          @click="toast.action?.onClick"
        >
          {{ toast.action.label }}
        </button>
      </ToastAction>
    </ToastRoot>

    <ToastViewport
      class="fixed top-4 -right-8 transform -translate-x-1/2 flex flex-col m-0 list-none z-[2147483647] outline-none"
    />
  </ToastProvider>
</template>
