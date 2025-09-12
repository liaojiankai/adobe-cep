<script setup lang="ts">
import {
  HoverCardContent,
  HoverCardPortal,
  HoverCardRoot,
  HoverCardTrigger,
} from 'reka-ui';

type EventType = 'copyPrompt' | 'copySeed' | 'saveImage' | 'openFolder';
interface Emits {
  (e: 'copyPrompt'): void;
  (e: 'copySeed'): void;
  (e: 'saveImage'): void;
  (e: 'openFolder'): void;
}
const emit = defineEmits<Emits>();

type Props = {
  data?: any;
};

withDefaults(defineProps<Props>(), {});

const target = shallowRef();

const hoverState = defineModel('open', {
  type: Boolean,
  default: false,
});

const emitEvent = (event: EventType) => {
  emit(event as any);
};
</script>

<template>
  <div ref="target">
    <HoverCardRoot v-model:open="hoverState" :open-delay="10" class="relative">
      <HoverCardTrigger class="" target="_blank" rel="noreferrer noopener">
        <slot></slot>
      </HoverCardTrigger>
      <HoverCardPortal :to="target">
        <HoverCardContent class="z-[99999]" :side-offset="5">
          <div v-if="open" class="bg-fill-1 p-2 rounded-sm">
            <div class="flex flex-col gap-2.5 text-text-1 text-base">
              <div
                v-if="data?.prompt"
                class="menu"
                @click.stop="emitEvent('copyPrompt')"
              >
                复制提示词
              </div>
              <div
                v-if="data?.seed"
                class="menu"
                @click.stop="emitEvent('copySeed')"
              >
                复制种子值
              </div>
              <div class="menu" @click.stop="emitEvent('saveImage')">
                保存图片
              </div>
              <div class="menu" @click.stop="emitEvent('openFolder')">
                打开文件夹
              </div>
            </div>
          </div>
        </HoverCardContent>
      </HoverCardPortal>
    </HoverCardRoot>
  </div>
</template>

<style lang="scss" scoped>
.menu {
  @apply hover:bg-fill-3 cursor-pointer py-1 px-2.5 rounded-xs;

  &:hover {
    background-color: #3b82f61a;
    color: var(--brand-1);
  }
}
</style>
