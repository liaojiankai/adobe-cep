<script setup lang="ts">
interface Props {
  modelValue?: boolean;
  disabled?: boolean;
  size?: 'small' | 'medium' | 'large';
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
}
const emit = defineEmits<Emits>();

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  disabled: false,
  size: 'medium',
});

const toggle = () => {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue);
  }
};
</script>

<template>
  <div class="switch-wrapper" :class="{ disabled: disabled }">
    <div
      class="switch"
      :class="[
        size,
        {
          active: modelValue,
          disabled: disabled,
        },
      ]"
      role="switch"
      :aria-checked="modelValue"
      :aria-disabled="disabled"
      tabindex="0"
      @click="toggle"
      @keydown.enter="toggle"
      @keydown.space.prevent="toggle"
    >
      <div class="switch-thumb"></div>
    </div>
  </div>
</template>

<style scoped>
.switch-wrapper {
  display: flex;
  align-items: center;
  gap: 8px;
}

.switch-label {
  color: #ffffff;
  font-size: 14px;
  line-height: 1;
  user-select: none;
}

.switch {
  position: relative;
  background: #3e3e3e;
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.2s ease;
  border: 1px solid #555;
}

.switch.small {
  width: 32px;
  height: 18px;
}

.switch.medium {
  width: 44px;
  height: 24px;
}

.switch.large {
  width: 56px;
  height: 30px;
}

.switch:hover:not(.disabled) {
  background: var(--line-2);
}

.switch.active {
  background: #007acc;
  border-color: #007acc;
}

.switch.active:hover:not(.disabled) {
  background: #0086d4;
}

.switch.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.switch-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
  background: #ffffff;
  border-radius: 50%;
  transition: all 0.2s ease;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}

.switch.small .switch-thumb {
  width: 14px;
  height: 14px;
}

.switch.medium .switch-thumb {
  width: 20px;
  height: 20px;
}

.switch.large .switch-thumb {
  width: 26px;
  height: 26px;
}

.switch.active.small .switch-thumb {
  transform: translateX(14px);
}

.switch.active.medium .switch-thumb {
  transform: translateX(20px);
}

.switch.active.large .switch-thumb {
  transform: translateX(26px);
}

.switch:focus {
  box-shadow: 0 0 0 2px rgba(0, 122, 204, 0.3);
}
</style>
