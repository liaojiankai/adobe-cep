<script setup lang="ts">
import { computed, ref } from 'vue';

interface Props {
  modelValue?: string;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  disabled?: boolean;
  label?: string;
  required?: boolean;
  showCount?: boolean;
  resize?: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: string): void;
  (e: 'focus', event: FocusEvent): void;
  (e: 'blur', event: FocusEvent): void;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  placeholder: '请输入提示词...',
  maxLength: undefined,
  rows: 4,
  disabled: false,
  label: '',
  required: false,
  showCount: true,
  resize: true,
});

const emit = defineEmits<Emits>();

const isFocused = ref(false);

const characterCount = computed(() => {
  return props.modelValue.length;
});

const isOverLimit = computed(() => {
  return props.maxLength ? characterCount.value > props.maxLength : false;
});

const handleInput = (event: Event) => {
  const target = event.target as HTMLTextAreaElement;
  let value = target.value;

  if (props.maxLength && value.length > props.maxLength) {
    value = value.slice(0, props.maxLength);
    target.value = value;
  }

  emit('update:modelValue', value);
};

const handleFocus = (event: FocusEvent) => {
  isFocused.value = true;
  emit('focus', event);
};

const handleBlur = (event: FocusEvent) => {
  isFocused.value = false;
  emit('blur', event);
};

const clear = () => {
  if (!props.disabled) {
    emit('update:modelValue', '');
  }
};
</script>

<template>
  <div class="prompt-wrapper" :class="{ disabled: disabled }">
    <div v-if="label || required" class="prompt-header">
      <label class="prompt-label">
        {{ label }}
        <span v-if="required" class="required-mark">*</span>
      </label>
    </div>

    <div
      class="prompt-container"
      :class="{
        focused: isFocused,
        'over-limit': isOverLimit,
        disabled: disabled,
      }"
    >
      <textarea
        :value="modelValue"
        :placeholder="placeholder"
        :rows="rows"
        :disabled="disabled"
        :maxlength="maxLength"
        class="prompt-textarea"
        :class="{ 'no-resize': !resize }"
        @input="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
      ></textarea>

      <div v-if="modelValue && !disabled" class="prompt-actions">
        <button type="button" class="clear-btn" title="清空内容" @click="clear">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
            />
          </svg>
        </button>
      </div>
    </div>

    <div v-if="showCount || maxLength" class="prompt-footer">
      <div class="character-count" :class="{ 'over-limit': isOverLimit }">
        {{ characterCount }}{{ maxLength ? `/${maxLength}` : '' }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.prompt-wrapper {
  width: 100%;
}

.prompt-header {
  margin-bottom: 8px;
}

.prompt-label {
  color: #ffffff;
  font-size: 14px;
  line-height: 1;
  user-select: none;
}

.required-mark {
  color: #ff4757;
  margin-left: 2px;
}

.prompt-container {
  position: relative;
  background: #2f2f2f;
  border: 1px solid #3e3e3e;
  border-radius: 4px;
  transition: all 0.2s ease;
}

.prompt-container:hover:not(.disabled) {
  border-color: #555;
}

.prompt-container.focused {
  border-color: #007acc;
  box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.1);
}

.prompt-container.over-limit {
  border-color: #ff4757;
}

.prompt-container.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.prompt-textarea {
  width: 100%;
  background: transparent;
  border: none;
  color: #ffffff;
  font-size: 14px;
  line-height: 1.5;
  padding: 12px;
  resize: vertical;
  min-height: 100px;
}

.prompt-textarea.no-resize {
  resize: none;
}

.prompt-textarea::placeholder {
  color: #888;
}

.prompt-textarea:disabled {
  cursor: not-allowed;
}

.prompt-actions {
  position: absolute;
  top: 8px;
  right: 8px;
}

.clear-btn {
  background: transparent;
  border: none;
  color: #888;
  cursor: pointer;
  padding: 4px;
  border-radius: 2px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.clear-btn:hover {
  background: #3e3e3e;
  color: #ffffff;
}

.prompt-footer {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.character-count {
  font-size: 12px;
  color: #888;
  transition: color 0.2s ease;
}

.character-count.over-limit {
  color: #ff4757;
}
</style>
