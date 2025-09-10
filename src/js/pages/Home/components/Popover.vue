<script setup lang="ts">
import {
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui';

import { Icon } from '@/components';
import { isCEPEnvironment } from '@/constants';
import { useTaskStore } from '@/stores';
import { useAuthStore } from '@/stores/auth';
import { generateSeed } from '@/utils';

import Number from './Number.vue';

type Props = {
  hasSeed?: boolean;
};

withDefaults(defineProps<Props>(), {});

const taskStore = useTaskStore();
const isRandom = ref(false);
const router = useRouter();
const authStore = useAuthStore();
const seed = ref<number | undefined>();
const requestCount = ref<number>(1);

function genNumber() {
  return generateSeed();
}

const handleSignout = () => {
  // 执行登出操作
  authStore.logout();
  taskStore.clear();
  // 重定向到登录页面
  router.push('/login');
};

const open = ref(false);

// 标记触发器与内容元素，便于 CEP 环境中做路径判断
const triggerEl = ref<HTMLElement | null>(null);
const contentEl = ref<HTMLElement | null>(null);

// CEP: 在部分宿主下 document 事件冒泡不稳定，这里同时监听捕获与冒泡，并且监听 focusin
if (isCEPEnvironment) {
  const isEventInside = (event: Event) => {
    const t = event.target as HTMLElement | null;
    const path = (event as any).composedPath ? (event as any).composedPath() as Array<EventTarget> : [];
    const trigger = triggerEl.value;
    const content = contentEl.value;
    if (!t) return false;
    // 路径包含则视为内部
    if (path && path.length) {
      if ((trigger && path.includes(trigger)) || (content && path.includes(content))) return true;
    }
    // 回退：使用 contains 判断
    if ((trigger && trigger.contains(t)) || (content && content.contains(t))) return true;
    // data 属性标记回退
    if ((t.closest && t.closest('[data-common-params-popover="true"]'))) return true;
    return false;
  };

  const handleMaybeOutside = (event: Event) => {
    if (!open.value) return;
    if (isEventInside(event)) return;
    open.value = false;
  };

  onMounted(() => {
    // 捕获阶段 + 冒泡阶段
    document.addEventListener('click', handleMaybeOutside, true);
    document.addEventListener('mousedown', handleMaybeOutside, true);
    document.addEventListener('click', handleMaybeOutside);
    document.addEventListener('mousedown', handleMaybeOutside);
    // 焦点变更
    document.addEventListener('focusin', handleMaybeOutside, true);
  });

  onUnmounted(() => {
    document.removeEventListener('click', handleMaybeOutside, true);
    document.removeEventListener('mousedown', handleMaybeOutside, true);
    document.removeEventListener('click', handleMaybeOutside);
    document.removeEventListener('mousedown', handleMaybeOutside);
    document.removeEventListener('focusin', handleMaybeOutside, true);
  });
}

const handleRemoveActiveTask = () => {
  taskStore.removeActiveTask();
  open.value = false;
};
const handleRemoveQueuedTask = () => {
  taskStore.removeQueuedTask();
  open.value = false;
};
const handleRemovePaddingTask = () => {
  taskStore.removePaddingTask();
  open.value = false;
};

function handleRandomSeed() {
  // 只有在未勾选"固定"时才生成新的随机数
  // if (!isRandom.value) {
  seed.value = genNumber();
  // }
}

function resetSeed() {
  seed.value = undefined; // genNumber();
}

defineExpose({
  getData: () => ({
    seed: seed.value || genNumber(),
    isRandom: isRandom.value,
    requestCount: requestCount.value,
  }),
  resetSeed,
});
</script>

<template>
  <PopoverRoot v-model:open="open">
    <PopoverTrigger
      ref="triggerEl"
      data-common-params-popover="true"
      class=""
      aria-label="Update dimensions"
    >
      <slot></slot>
    </PopoverTrigger>
    <PopoverPortal>
      <!-- 全屏透明遮罩：点击立即收起（覆盖宿主事件差异） -->
      <div
        v-if="open"
        class="fixed inset-0 z-20"
        style="background: transparent;"
        @click="open = false"
      ></div>
      <PopoverContent
        ref="contentEl"
        data-common-params-popover="true"
        side="bottom"
        prioritize-position
        :collision-padding="{ top: 10, right: 20 }"
        class="z-30 w-[390px] min-h-[200px] p-4 rounded"
        style="
          background-color: var(--fill-1);
          border: 1px solid var(--line-2);
          box-shadow: 0 0 30px 0 rgba(0, 0, 0, 0.5);
        "
      >
        <div class="flex flex-col gap-3 text-white text-sm">
          <div class="flex">
            <p class="text-white text-sm font-normal w-16">常用参数</p>
          </div>

          <!-- 请求次数部分 -->
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-4">
              <label class="text-text-2 text-sm w-16" for="requestCount"
                >请求次数:</label
              >
              <div class="flex-1 h-8 bg-white border-2 border-blue-500 rounded">
                <!-- <input
                  id="requestCount"
                  v-model="requestCount"
                  class="w-full h-full px-2 text-sm outline-none bg-transparent text-gray-800"
                /> -->
                <Number
                  v-model="requestCount"
                  :min="0"
                  :max="10"
                  class="w-full h-full px-2 text-sm outline-none bg-transparent text-gray-800"
                />
              </div>
            </div>
          </div>

          <!-- 种子值部分 -->
          <div v-if="hasSeed" class="flex flex-col gap-2">
            <div class="flex items-center gap-4">
              <label class="text-text-2 text-sm w-16" for="seed">种子值:</label>
              <div class="flex items-center gap-2">
                <input
                  v-model="isRandom"
                  type="checkbox"
                  class="w-4 h-4 cursor-pointer appearance-none"
                />
                <span class="text-text-2 text-sm">固定</span>
              </div>
              <div class="flex-1 w-fit">
                <div class="relative">
                  <Number
                    v-model="seed"
                    :min="0"
                    :max="2147483647"
                    class="w-full h-8 px-2 pr-8 text-sm rounded text-white outline-none"
                    style="
                      background-color: var(--fill-1);
                      border: 1px solid var(--line-2);
                    "
                  />
                  <div
                    class="absolute right-2 top-1/2 transform -translate-y-1/2"
                  >
                    <Icon
                      name="Random2"
                      class="cursor-pointer text-text-2 hover:text-text-1 transition-colors w-4 h-4"
                      @click="handleRandomSeed"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 状态按钮部分 -->
          <div class="flex flex-col gap-2">
            <div class="flex items-center gap-4">
              <label class="text-text-2 text-sm w-16">取消:</label>
              <div class="flex-1 flex justify-end">
                <div class="flex gap-2">
                  <button
                    class="flex items-center gap-2 w-17 h-8 px-2 text-sm text-white hover:opacity-80 transition-colors rounded"
                    style="
                      background-color: #1b1b1b;
                      border: 1px solid var(--line-2);
                    "
                    @click="handleRemoveActiveTask"
                  >
                    <Icon name="Refresh" class="size-3" />
                    <span>激活</span>
                  </button>
                  <button
                    class="flex items-center gap-2 w-17 h-8 px-2 text-sm text-white hover:opacity-80 transition-colors rounded"
                    style="
                      background-color: #1b1b1b;
                      border: 1px solid var(--line-2);
                    "
                    @click="handleRemoveQueuedTask"
                  >
                    <Icon name="Clock" class="size-3" />
                    <span>排队</span>
                  </button>
                  <button
                    class="flex items-center gap-2 w-17 h-8 px-2 text-sm text-white hover:opacity-80 transition-colors rounded"
                    style="
                      background-color: #1b1b1b;
                      border: 1px solid var(--line-2);
                    "
                    @click="handleRemovePaddingTask"
                  >
                    <Icon name="More2" class="size-3" />
                    <span>全部</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 分隔线 -->
          <div
            class="w-[425px] h-px my-2 -mx-4"
            style="background-color: var(--line-2)"
          ></div>

          <!-- Logout 按钮 -->
          <div class="flex justify-end -mt-2">
            <button
              class="w-25 h-8 px-4 text-sm text-white hover:opacity-80 transition-colors rounded"
              style="
                background-color: var(--fill-1);
                border: 1px solid var(--line-2);
              "
              @click="handleSignout"
            >
              <span>Logout</span>
            </button>
          </div>
        </div>

        <PopoverArrow class="fill-fill-3 stroke-fill-3" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style lang="scss" scoped>
input[type='checkbox'] {
  position: relative;
  background-color: white;
  border: 1px solid #000000;
  transition: all 0.2s ease;
}

input[type='checkbox']:checked {
  background-color: #3b82f6;
  border: 1px solid #000000;
}

input[type='checkbox']:checked::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #000000;
  font-size: 12px;
  font-weight: bold;
  line-height: 1;
}
</style>
