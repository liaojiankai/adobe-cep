<script setup lang="ts">
import { watch } from 'vue';

interface Props {
  modelValue?: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  placeholder?: string;
  error?: string;
}

const props = withDefaults(defineProps<Props>(), {
  min: 0,
  max: 100,
  disabled: false,
  placeholder: '请输入整数',
});

const numberValue = defineModel<number | undefined>('modelValue', {
  type: [Number, undefined] as any,
  default: undefined,
});

// 验证输入值是否为有效整数
const validateInteger = (value: string): boolean => {
  const parsed = parseInt(value, 10);
  return !isNaN(parsed) && parsed.toString() === value.trim();
};

// 验证值是否在范围内
const validateRange = (value: number): boolean => {
  return value >= props.min && value <= props.max;
};

// 处理输入事件
const handleInput = (event: Event) => {
  if (props.disabled) return;

  const target = event.target as HTMLInputElement;
  const inputValue = target.value.trim();

  // 如果输入为空，清空值
  if (inputValue === '') {
    numberValue.value = undefined;
    return;
  }

  // 验证是否为整数
  if (!validateInteger(inputValue)) {
    // 如果不是有效整数，恢复到上一个有效值
    target.value = numberValue.value?.toString() || '';
    return;
  }

  const parsed = parseInt(inputValue, 10);

  // 验证范围
  if (!validateRange(parsed)) {
    // 如果超出范围，限制到边界值
    const constrainedValue = Math.max(props.min, Math.min(props.max, parsed));
    numberValue.value = constrainedValue;
    target.value = constrainedValue.toString();
    return;
  }

  numberValue.value = parsed;
};

// 处理键盘事件，只允许数字、减号、退格和删除键
const handleKeydown = (event: KeyboardEvent) => {
  if (props.disabled) return;

  const allowedKeys = [
    'Backspace',
    'Delete',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
    'Tab',
    'Enter',
  ];

  // 允许特殊键
  if (allowedKeys.includes(event.key)) {
    return;
  }

  // 允许数字
  if (event.key >= '0' && event.key <= '9') {
    return;
  }

  // 允许负号（只在开头且min < 0时）
  if (event.key === '-' && props.min < 0) {
    const target = event.target as HTMLInputElement;
    const cursorPos = target.selectionStart || 0;
    // 只允许在开头输入负号
    if (cursorPos === 0 && !target.value.includes('-')) {
      return;
    }
  }

  // Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
  if (event.ctrlKey && ['a', 'c', 'v', 'x'].includes(event.key.toLowerCase())) {
    return;
  }

  // 阻止其他所有按键
  event.preventDefault();
};

// 处理粘贴事件
const handlePaste = (event: ClipboardEvent) => {
  if (props.disabled) return;

  event.preventDefault();
  const pastedText = event.clipboardData?.getData('text/plain') || '';

  if (validateInteger(pastedText)) {
    const parsed = parseInt(pastedText, 10);
    if (validateRange(parsed)) {
      numberValue.value = parsed;
      (event.target as HTMLInputElement).value = parsed.toString();
    }
  }
};

// 处理失焦事件，确保值在有效范围内
const handleBlur = (event: Event) => {
  const target = event.target as HTMLInputElement;
  const value = target.value.trim();

  if (value === '') {
    numberValue.value = undefined;
    return;
  }

  if (validateInteger(value)) {
    const parsed = parseInt(value, 10);
    const constrainedValue = Math.max(props.min, Math.min(props.max, parsed));
    numberValue.value = constrainedValue;
    target.value = constrainedValue.toString();
  } else {
    // 如果不是有效整数，恢复到上一个有效值或清空
    target.value = numberValue.value?.toString() || '';
  }
};

// 计算样式类

// 监听modelValue变化，更新显示值
watch(
  () => props.modelValue,
  newValue => {
    if (newValue !== undefined && !validateRange(newValue)) {
      // 如果传入的值超出范围，自动约束
      const constrainedValue = Math.max(
        props.min,
        Math.min(props.max, newValue)
      );
      numberValue.value = constrainedValue;
    }
  }
);
</script>

<template>
  <input
    :value="numberValue || ''"
    :disabled="disabled"
    :placeholder="placeholder"
    type="number"
    inputmode="numeric"
    autocomplete="off"
    @input="handleInput"
    @keydown="handleKeydown"
    @paste="handlePaste"
    @blur="handleBlur"
  />
</template>

<style scoped></style>
