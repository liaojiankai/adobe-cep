<script setup lang="ts">
import {
  ComboboxAnchor,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from 'reka-ui';
import { ref, watch } from 'vue';

import { useClickOutside } from '@/composables';

// type AcceptableValue = string | number | bigint | Record<string, any> | null;

type Options = {
  value: any;
  label: string;
  [key: string]: any;
};

type Props = {
  options: Options[] | (() => Promise<Options[]>);
  placeholder?: string;
};

interface Emits {
  (e: 'change', value: string | number): any;
  (e: 'visibleChange', visible: boolean): any;
}
const emit = defineEmits<Emits>();

const value = defineModel('modelValue', {
  //  modelValue?: string | null;
  //  type:
  type: String,
  default: null,
});
const target = useTemplateRef<HTMLElement>('target');
useClickOutside(target, () => {
  if (open.value) {
    open.value = false;
  }
});

watch(value, val => {
  emit('change', val);
});

const search = ref('');

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择...',
});

const open = ref(false);
const loading = ref(false);
const resolvedOptions = ref<Options[]>([]);

// 解析 options（支持同步数组或异步函数）
const loadOptions = async () => {
  if (typeof props.options === 'function') {
    loading.value = true;
    try {
      resolvedOptions.value = await props.options();
    } catch (error) {
      console.error('Failed to load options:', error);
      resolvedOptions.value = [];
    } finally {
      loading.value = false;
    }
  } else {
    resolvedOptions.value = props.options;
  }
};

// 当 options 改变时重新加载
watch(() => props.options, loadOptions, { immediate: true });
watch(
  () => open.value,
  (visible: boolean) => {
    emit('visibleChange', visible);
  }
);

const onOpenChange = (isOpen: boolean) => {
  open.value = isOpen;
  // 当打开下拉框时，如果是函数类型的 options，重新加载
  if (isOpen && typeof props.options === 'function') {
    loadOptions();
  }
};

const displayValue = () => {
  const selectedOption = resolvedOptions.value?.find(
    option => option.value === value.value
  );
  return selectedOption ? selectedOption.label : value.value;
};
</script>

<template>
  <div ref="target" class="w-full">
    <ComboboxRoot
      v-model="value"
      v-model:open="open"
      class="relative w-full"
      @update:open="onOpenChange"
    >
      <ComboboxAnchor
        class="rounded-sm border border-solid px-[15px] text-xs leading-none h-8 bg-fill-3 flex items-center"
        :class="[open ? 'border-brand-1' : 'border-line-2']"
      >
        <ComboboxTrigger class="flex w-full items-center">
          <slot name="prepend"></slot>
          <ComboboxInput
            v-model="search"
            class="!bg-transparent outline-none selection:bg-grass5 placeholder-stone-400 h-8 w-full"
            :placeholder="placeholder"
            :display-value="displayValue"
          />
          <div :class="{ 'rotate-180': open }">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
              <path
                d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"
              />
            </svg>
          </div>
        </ComboboxTrigger>
      </ComboboxAnchor>

      <ComboboxContent
        class="absolute z-[999] mt-1 overflow-hidden rounded-xs bg-fill-3 w-full py-2"
      >
        <ComboboxViewport class="p-[5px] max-h-[200px] w-full overflow-hidden">
          <!-- 加载状态 -->
          <div v-if="loading" class="text-xs font-medium text-center py-2">
            加载中...
          </div>

          <!-- 空状态 -->
          <ComboboxEmpty v-else class="text-xs font-medium text-center py-2" />

          <!-- 选项列表 -->
          <template v-for="item in resolvedOptions" :key="item.value">
            <ComboboxItem
              v-if="!loading"
              :value="item.value"
              :class="{ 'select-option-selected': item.value == value }"
              class="select-option relative rounded-xs flex items-center px-2 h-[25px] text-xs"
            >
              <span> {{ item.label }} </span>
            </ComboboxItem>
          </template>
        </ComboboxViewport>
      </ComboboxContent>
    </ComboboxRoot>
  </div>
</template>
