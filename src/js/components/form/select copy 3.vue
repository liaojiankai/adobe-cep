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
import { ref } from 'vue';

// type AcceptableValue = string | number | bigint | Record<string, any> | null;

type Options = {
  value: any;
  label: string;
  [key: string]: any;
};

type Props = {
  options: Options[];
  placeholder?: string;
};

const props = withDefaults(defineProps<Props>(), {
  placeholder: '请选择...',
});

const value = defineModel('modelValue', {
  //  modelValue?: string | null;
  //  type:
  type: String,
  default: null,
});
const search = ref('');
const open = ref(false);

const onOpenChange = (isOpen: boolean) => {
  open.value = isOpen;
  // 当下拉框关闭时，重置搜索框为选中项的标签
  if (!isOpen && value.value) {
    const selectedOption = props.options.find(
      option => option.value === value.value
    );
    search.value = selectedOption ? selectedOption.label : '';
  }
};
const displayValue = (value: any) => {
  const selectedOption = props.options.find(option => option.value === value);
  return selectedOption ? selectedOption.label : '';
};
</script>

<template>
  <ComboboxRoot
    v-model="value"
    class="relative w-full"
    @update:open="onOpenChange"
  >
    <ComboboxAnchor
      class="shadow rounded-sm border border-solid px-[15px] text-xs leading-none h-8 bg-fill-2 flex items-center"
      :class="[open ? 'border-brand-1' : 'border-transparent']"
    >
      <ComboboxTrigger class="flex w-full items-center">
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
      class="absolute z-[999] mt-1 overflow-hidden rounded-xs bg-fill-2 w-full py-2"
    >
      <ComboboxViewport class="p-[5px] max-h-[200px] w-full">
        <ComboboxEmpty
          class="text-mauve8 text-xs font-medium text-center py-2"
        />

        <template v-for="item in options" :key="item.value">
          <ComboboxItem
            :value="item.value"
            :class="{ 'select-option-selected': item.value == value }"
            class="text-xs rounded-[3px] flex items-center px-2 h-[25px] relative hover:bg-line-3 hover:text-brand-1"
          >
            <span> {{ item.label }} </span>
          </ComboboxItem>
        </template>
      </ComboboxViewport>
    </ComboboxContent>
  </ComboboxRoot>
</template>
