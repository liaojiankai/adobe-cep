<script setup lang="ts">
import { computed, nextTick, onUnmounted, ref, watch } from 'vue';

interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
  group?: string;
}

interface Props {
  modelValue?: any;
  options?: SelectOption[];
  placeholder?: string;
  multiple?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  loading?: boolean;
  label?: string;
  required?: boolean;
  maxTagCount?: number;
  size?: 'small' | 'medium' | 'large';
}

interface Emits {
  (e: 'update:modelValue', value: any): void;
  (e: 'change', value: any, option: SelectOption | SelectOption[]): void;
  (e: 'search', query: string): void;
  (e: 'focus', event: FocusEvent): void;
  (e: 'blur', event: FocusEvent): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  options: () => [],
  placeholder: '请选择...',
  multiple: false,
  searchable: false, //
  clearable: false, // 默认启用清空功能
  disabled: false,
  loading: false,
  label: '',
  required: false,
  maxTagCount: 3,
  size: 'medium',
});

const emit = defineEmits<Emits>();

const selectRef = ref<HTMLDivElement>();
const inputRef = ref<HTMLInputElement>();
const dropdownRef = ref<HTMLDivElement>();

const isOpen = ref(false);
const isFocused = ref(false);
const searchQuery = ref('');
const focusedIndex = ref(-1);
const showFloatingTags = ref(false);
const isSelecting = ref(false); // 选择状态标志
const isKeyboardSelecting = ref(false); // 键盘选择状态标志

const selectedOptions = computed(() => {
  if (!props.modelValue) return [];

  if (props.multiple) {
    return props.options.filter(
      option =>
        Array.isArray(props.modelValue) &&
        props.modelValue.includes(option.value)
    );
  } else {
    const option = props.options.find(opt => opt.value === props.modelValue);
    return option ? [option] : [];
  }
});

const filteredOptions = computed(() => {
  if (!props.searchable || !searchQuery.value) {
    return props.options;
  }

  return props.options.filter(option =>
    option.label.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const displayValue = computed(() => {
  if (selectedOptions.value.length === 0) {
    return props.placeholder;
  }

  if (props.multiple) {
    if (selectedOptions.value.length <= props.maxTagCount) {
      return selectedOptions.value.map(opt => opt.label).join(', ');
    } else {
      const visibleTags = selectedOptions.value.slice(0, props.maxTagCount);
      const remainingCount = selectedOptions.value.length - props.maxTagCount;
      return `${visibleTags.map(opt => opt.label).join(', ')} +${remainingCount}`;
    }
  } else {
    return selectedOptions.value[0]?.label || '';
  }
});

const showClearButton = computed(() => {
  return props.clearable && !props.disabled && selectedOptions.value.length > 0;
});

const scrollToSelectedOption = () => {
  if (!dropdownRef.value) return;

  // 查找当前选中的选项
  let selectedIndex = -1;
  if (props.multiple && Array.isArray(props.modelValue)) {
    // 多选模式：找到第一个选中的选项
    selectedIndex = filteredOptions.value.findIndex(option =>
      props.modelValue.includes(option.value)
    );
  } else if (props.modelValue !== undefined) {
    // 单选模式：找到选中的选项
    selectedIndex = filteredOptions.value.findIndex(
      option => option.value === props.modelValue
    );
  }

  if (selectedIndex >= 0) {
    nextTick(() => {
      const optionElements = dropdownRef.value?.querySelectorAll(
        '.select-option-base'
      );
      if (optionElements && optionElements[selectedIndex]) {
        const selectedElement = optionElements[selectedIndex] as HTMLElement;
        selectedElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    });
  }
};

const scrollToFocusedOption = () => {
  if (!dropdownRef.value || focusedIndex.value < 0) return;

  nextTick(() => {
    const optionElements = dropdownRef.value?.querySelectorAll(
      '.select-option-base'
    );
    if (optionElements && optionElements[focusedIndex.value]) {
      const focusedElement = optionElements[focusedIndex.value] as HTMLElement;
      focusedElement.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  });
};

const toggleDropdown = () => {
  if (props.disabled) {
    return;
  }

  isOpen.value = !isOpen.value;
  focusedIndex.value = -1;

  if (isOpen.value) {
    nextTick(() => {
      if (props.searchable && inputRef.value) {
        inputRef.value.focus();
      }
      // 滚动到选中的选项
      scrollToSelectedOption();
    });
  } else {
    searchQuery.value = '';
  }
};

const selectOption = (option: SelectOption) => {
  if (option.disabled) return;

  // 清除焦点状态和设置选择状态
  focusedIndex.value = -1;
  isSelecting.value = true;

  // 短暂延迟后清除选择状态
  setTimeout(() => {
    isSelecting.value = false;
  }, 150);

  if (props.multiple) {
    const currentValues = Array.isArray(props.modelValue)
      ? [...props.modelValue]
      : [];
    const index = currentValues.indexOf(option.value);

    if (index > -1) {
      currentValues.splice(index, 1);
    } else {
      currentValues.push(option.value);
    }

    emit('update:modelValue', currentValues);
    emit('change', currentValues, selectedOptions.value);
  } else {
    emit('update:modelValue', option.value);
    emit('change', option.value, option);

    // 使用 nextTick 确保关闭操作在下一个事件循环中执行
    nextTick(() => {
      isOpen.value = false;
      searchQuery.value = '';

      // 单选模式下选择后失去焦点
      if (selectRef.value) {
        selectRef.value.blur();
      }
    });
  }
};

const clearSelection = (event: Event) => {
  event.stopPropagation();

  if (props.multiple) {
    emit('update:modelValue', []);
    emit('change', [], []);
  } else {
    emit('update:modelValue', undefined);
    // 单选模式下清空时，传递当前选中的选项作为第二个参数
    const currentOption = selectedOptions.value[0];
    emit('change', undefined, currentOption || null);
  }
};

const removeTag = (option: SelectOption, event: Event) => {
  event.stopPropagation();

  if (props.multiple && Array.isArray(props.modelValue)) {
    const newValues = props.modelValue.filter(value => value !== option.value);
    emit('update:modelValue', newValues);
    emit(
      'change',
      newValues,
      selectedOptions.value.filter(opt => opt.value !== option.value)
    );
  }
};

const handleSearch = (event: Event) => {
  const target = event.target as HTMLInputElement;
  searchQuery.value = target.value;
  // 搜索时重置焦点索引
  focusedIndex.value = -1;
  emit('search', searchQuery.value);
};

const handleSearchKeydown = (event: KeyboardEvent) => {
  // 在搜索输入框中的键盘事件处理
  // const maxIndex = filteredOptions.value.length - 1;

  switch (event.key) {
    // case 'ArrowDown':
    //   event.preventDefault();
    //   if (filteredOptions.value.length > 0) {
    //     focusedIndex.value =
    //       focusedIndex.value < maxIndex ? focusedIndex.value + 1 : 0;
    //     scrollToFocusedOption();
    //   }
    //   break;

    // case 'ArrowUp':
    //   event.preventDefault();
    //   if (filteredOptions.value.length > 0) {
    //     focusedIndex.value =
    //       focusedIndex.value > 0 ? focusedIndex.value - 1 : maxIndex;
    //     scrollToFocusedOption();
    //   }
    //   break;

    case 'Enter':
      event.preventDefault();

      if (
        focusedIndex.value >= 0 &&
        filteredOptions.value[focusedIndex.value]
      ) {
        // 设置键盘选择标志
        isKeyboardSelecting.value = true;

        selectOption(filteredOptions.value[focusedIndex.value]);

        // 确保单选模式下关闭下拉框
        if (!props.multiple) {
          nextTick(() => {
            isOpen.value = false;
            searchQuery.value = '';
            // 清除键盘选择标志
            setTimeout(() => {
              isKeyboardSelecting.value = false;
            }, 100);
          });
        } else {
          // 清除键盘选择标志
          setTimeout(() => {
            isKeyboardSelecting.value = false;
          }, 100);
        }
      }
      break;

    case 'Escape':
      event.preventDefault();
      isOpen.value = false;
      searchQuery.value = '';
      break;
  }
};

const handleKeydown = (event: KeyboardEvent) => {
  if (props.disabled) return;

  // 如果当前焦点在搜索输入框上，则不处理容器的键盘事件
  if (
    props.searchable &&
    isOpen.value &&
    document.activeElement === inputRef.value
  ) {
    return;
  }

  switch (event.key) {
    case 'Enter':
      event.preventDefault();

      if (isOpen.value && focusedIndex.value >= 0) {
        // 设置键盘选择标志
        isKeyboardSelecting.value = true;

        selectOption(filteredOptions.value[focusedIndex.value]);

        // 确保单选模式下关闭下拉框
        if (!props.multiple) {
          nextTick(() => {
            isOpen.value = false;
            searchQuery.value = '';
            // 清除键盘选择标志
            setTimeout(() => {
              isKeyboardSelecting.value = false;
            }, 100);
          });
        } else {
          // 清除键盘选择标志
          setTimeout(() => {
            isKeyboardSelecting.value = false;
          }, 100);
        }
      } else {
        toggleDropdown();
      }
      break;

    case 'Escape':
      event.preventDefault();
      if (isOpen.value) {
        isOpen.value = false;
        searchQuery.value = '';
      }
      break;

    case 'ArrowDown':
      event.preventDefault();
      if (!isOpen.value) {
        toggleDropdown();
      } else {
        focusedIndex.value = Math.min(
          focusedIndex.value + 1,
          filteredOptions.value.length - 1
        );
        scrollToFocusedOption();
      }
      break;

    case 'ArrowUp':
      event.preventDefault();
      if (isOpen.value) {
        focusedIndex.value = Math.max(focusedIndex.value - 1, 0);
        scrollToFocusedOption();
      }
      break;

    case 'Tab':
      if (isOpen.value) {
        isOpen.value = false;
        searchQuery.value = '';
      }
      break;
  }
};

const handleFocus = (event: FocusEvent) => {
  isFocused.value = true;
  emit('focus', event);
};

const handleBlur = (event: FocusEvent) => {
  isFocused.value = false;
  emit('blur', event);
};

const handleSelectClick = (event?: Event) => {
  // 如果正在键盘选择，忽略点击事件
  if (isKeyboardSelecting.value) {
    return;
  }

  if (event) {
    event.stopPropagation();
  }
  toggleDropdown();
};

const handleLabelClick = (event?: Event) => {
  if (props.disabled) return;
  if (event) {
    event.stopPropagation();
  }
  toggleDropdown();
};

// 点击外部关闭dropdown
const handleOutsideClick = (event: Event) => {
  const target = event.target as Node;

  // 忽略selectRef内部的点击
  if (selectRef.value?.contains(target)) {
    return;
  }

  // 关闭dropdown
  isOpen.value = false;
  searchQuery.value = '';
  showFloatingTags.value = false;
};

// 监听isOpen变化，动态添加/移除事件监听器
watch(isOpen, newValue => {
  if (newValue) {
    // dropdown打开时添加监听器
    document.addEventListener('click', handleOutsideClick);
  } else {
    // dropdown关闭时移除监听器
    document.removeEventListener('click', handleOutsideClick);
  }
});

// 组件卸载时清理监听器
onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});
</script>

<template>
  <div class="w-full relative" :class="{ 'opacity-50': disabled }">
    <div v-if="label || required" class="mb-3">
      <label
        class="text-sm leading-xs select-none cursor-pointer"
        @click="handleLabelClick"
      >
        {{ label }}
        <span v-if="required" class="text-red-500 ml-0.5">*</span>
      </label>
    </div>

    <div
      ref="selectRef"
      class="select-container-base"
      :class="[
        // Size classes
        {
          'min-h-7': size === 'small',
          'min-h-8': size === 'medium',
          'min-h-10': size === 'large',
        },
        // State classes
        {
          'select-container-open': isOpen,
          'select-container-focused': isFocused,
          'select-container-disabled': disabled,
        },
      ]"
      tabindex="0"
      @click="handleSelectClick"
      @keydown="handleKeydown"
      @focus="handleFocus"
      @blur="handleBlur"
    >
      <div
        class="flex-1 flex items-center px-4 py-2 min-h-5 overflow-hidden relative cursor-pointer"
      >
        <!-- 多选模式：标签和搜索输入框共存 -->
        <div
          v-if="multiple && selectedOptions.length > 0"
          class="flex items-center gap-2 flex-1 overflow-hidden relative"
        >
          <!-- 标签容器 -->
          <div class="flex gap-1 items-center overflow-hidden shrink-0">
            <span
              v-for="option in selectedOptions.slice(0, maxTagCount)"
              :key="option.value"
              class="tag-primary max-w-[120px] shrink-0"
            >
              <span class="text-ellipsis-line flex-1 min-w-0">
                {{ option.label }}
              </span>
              <button
                type="button"
                class="bg-transparent border-none text-white/80 cursor-pointer p-0 flex items-center justify-center transition-colors hover:text-white shrink-0 ml-1"
                :disabled="disabled"
                @click="removeTag(option, $event)"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
                  />
                </svg>
              </button>
            </span>
            <span
              v-if="selectedOptions.length > maxTagCount"
              class="tag-secondary shrink-0 cursor-pointer"
              @mouseenter="showFloatingTags = true"
              @mouseleave="showFloatingTags = false"
              @click.stop="showFloatingTags = !showFloatingTags"
            >
              +{{ selectedOptions.length - maxTagCount }}
            </span>
          </div>

          <!-- 搜索输入框（在多选时）-->
          <input
            v-if="searchable && isOpen"
            ref="inputRef"
            type="text"
            :value="searchQuery"
            class="bg-transparent border-none text-sm flex-1 min-w-[80px] placeholder:text-tertiary"
            :placeholder="'搜索...'"
            @input="handleSearch"
            @keydown="handleSearchKeydown"
            @click.stop
          />

          <!-- 浮动显示的额外标签 -->
          <div
            v-if="selectedOptions.length > maxTagCount && showFloatingTags"
            class="absolute top-full left-0 right-0 mt-1 p-2 bg-fill-2 border border-line-1 rounded shadow-lg z-popover"
            @mouseenter="showFloatingTags = true"
            @mouseleave="showFloatingTags = false"
            @click.stop
          >
            <div class="flex flex-wrap gap-1">
              <span
                v-for="option in selectedOptions.slice(maxTagCount)"
                :key="option.value"
                class="tag-primary max-w-[120px]"
              >
                <span class="text-ellipsis-line flex-1 min-w-0">
                  {{ option.label }}
                </span>
                <button
                  type="button"
                  class="bg-transparent border-none text-white/80 cursor-pointer p-0 flex items-center justify-center transition-colors hover:text-white shrink-0 ml-1"
                  :disabled="disabled"
                  @click="removeTag(option, $event)"
                >
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
                    />
                  </svg>
                </button>
              </span>
            </div>
          </div>
        </div>

        <!-- 单选模式：搜索输入框或显示文本 -->
        <div v-else class="flex-1">
          <input
            v-if="searchable && isOpen"
            ref="inputRef"
            type="text"
            :value="searchQuery"
            class="bg-transparent border-none text-sm w-full placeholder:text-tertiary"
            :placeholder="placeholder"
            @input="handleSearch"
            @keydown="handleSearchKeydown"
            @click.stop
          />

          <div
            v-else
            class="text-sm overflow-hidden text-ellipsis whitespace-nowrap h-full w-full"
          >
            {{ displayValue }}
          </div>
        </div>
      </div>

      <div
        class="flex items-center justify-end gap-1 pr-4 shrink-0 min-w-[50px]"
      >
        <button
          v-if="showClearButton"
          type="button"
          class="bg-transparent border-none text-tertiary cursor-pointer p-1 rounded-xs flex items-center justify-center transition-all hover:bg-fill-3 shrink-0 w-[22px] h-[22px]"
          title="清空选择"
          @click="clearSelection"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
            />
          </svg>
        </button>

        <div
          class="text-tertiary transition-transform flex items-center justify-center shrink-0 w-[22px] h-[22px] cursor-pointer"
          :class="{ 'rotate-180': isOpen }"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"
            />
          </svg>
        </div>
      </div>

      <div
        v-if="isOpen"
        ref="dropdownRef"
        class="dropdown-base scrollbar-thin top-full left-0 right-0 mt-1 max-h-60 overflow-y-auto"
        style="z-index: 100"
        :class="{ selecting: isSelecting }"
      >
        <div v-if="loading" class="loading-container">
          <div class="loading-spinner"></div>
          <span>加载中...</span>
        </div>

        <div
          v-else-if="filteredOptions.length === 0"
          class="empty-state text-sm"
        >
          {{ searchQuery ? '无匹配结果' : '暂无数据' }}
        </div>

        <div v-else class="py-1">
          <div
            v-for="(option, index) in filteredOptions"
            :key="option.value"
            class="select-option-base select-option-hover"
            :class="{
              'select-option-focused': index === focusedIndex,
              'select-option-selected': multiple
                ? Array.isArray(modelValue) && modelValue.includes(option.value)
                : modelValue === option.value,
              'select-option-disabled': option.disabled,
            }"
            @click.stop="selectOption(option)"
          >
            <div class="flex-1">
              <span class="text-sm">{{ option.label }}</span>
              <span v-if="option.group" class="text-xs text-tertiary ml-2">{{
                option.group
              }}</span>
            </div>

            <div
              v-if="
                multiple &&
                Array.isArray(modelValue) &&
                modelValue.includes(option.value)
              "
              class="text-brand-1 flex items-center justify-center"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path
                  d="M9,20.42L2.79,14.21L5.62,11.38L9,14.77L18.88,4.88L21.71,7.71L9,20.42Z"
                />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 自定义样式 - 只保留 Tailwind 无法覆盖的样式 */
input:focus {
  outline: none;
}
</style>
