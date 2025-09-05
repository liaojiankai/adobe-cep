<script setup lang="ts">
import {
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui';

import { Icon } from '@/components';
import Checkbox from '@/components/form/checkbox.vue';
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
  if (!isRandom.value) {
    seed.value = genNumber();
  }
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
    <PopoverTrigger class="" aria-label="Update dimensions">
      <slot></slot>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        side="bottom"
        prioritize-position
        :collision-padding="{ top: 10, right: 5 }"
        class="z-30 rounded-sm p-5 bg-fill-3"
      >
        <div class="flex flex-col gap-3 text-text-1 text-base">
          <p class="font-semibold mb-2">常用参数</p>

          <!-- 请求次数部分 -->
          <div class="flex items-center gap-2">
            <label
              class="text-text-2 text-base font-semibold"
              for="requestCount"
              >生图数量:</label
            >
            <Number
              v-model="requestCount"
              class="request-count-input"
              :min="0"
              :max="10"
              placeholder="请输入 1~10"
            />

            <!-- <input
              id="requestCount"
              v-model="requestCount"

              type="number"
              :min="1"
              :max="10"
              @blur="checkCount"
            /> -->
          </div>

          <!-- 种子值部分 -->
          <div v-if="hasSeed" class="flex items-center gap-2">
            <label class="text-text-2 text-base font-semibold" for="seed"
              >种子值:</label
            >
            <!-- 种子值输入框 -->
            <Number
              v-model="seed"
              class="seed-input"
              :min="0"
              :max="2147483647"
            />
            <!-- <input
              id="seed"
              v-model="seed"
              :disabled="isRandom"
              class="seed-input"
              type="number"
              min="0"
            /> -->
            <!-- 固定种子值复选框 -->
            <div class="flex items-center gap-2">
              <Checkbox v-model="isRandom" />
              <span class="text-base text-gray-400">固定</span>
            </div>
            <!-- 随机生成按钮 -->
            <div>
              <Icon
                name="Random"
                class="cursor-pointer text-text-2 hover:text-text-1 transition-colors"
                @click="handleRandomSeed"
              />
            </div>
          </div>

          <!-- 状态按钮部分 -->
          <div class="flex items-center gap-2">
            <label class="text-text-2 text-base font-semibold">取消:</label>
            <div class="flex gap-1.5 items-center ml-10 w-72 justify-end">
              <!-- <button class="btn btn-no-border" @click="handleRemoveActiveTask">
                <MinusCircleOutlined />
                <span>取消</span>
              </button> -->
              <button class="btn btn-dark" @click="handleRemoveActiveTask">
                <InteractionOutlined />
                <span>激活</span>
              </button>
              <button class="btn btn-dark" @click="handleRemoveQueuedTask">
                <ClockCircleOutlined />
                <span>排队</span>
              </button>
              <button class="btn btn-dark" @click="handleRemovePaddingTask">
                <UnorderedListOutlined />
                <span>全部</span>
              </button>
            </div>
          </div>

          <!-- 分隔线 -->
          <div class="separator-line"></div>

          <!-- Logout 按钮 -->
          <div class="flex justify-end">
            <button
              class="btn-logout rounded-xs h-7 px-3 text-xs font-medium"
              @click="handleSignout"
            >
              Logout
            </button>
          </div>
        </div>

        <PopoverArrow class="fill-fill-3 stroke-fill-3" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style lang="scss" scoped>
.btn {
  @apply flex items-center gap-1 text-text-2 rounded-sm bg-fill-2 px-2 py-1.5 border border-solid border-line-3 hover:text-text-1 hover:bg-fill-3 transition-all;
  font-size: 14px;
}

.btn:hover {
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.btn-dark {
  background: #222121 !important;
  color: #ffffff !important;
}

.btn-dark:hover {
  background: #333333 !important;
  color: #ffffff !important;
}

.btn-no-border {
  border: none !important;
}

.btn-logout {
  background: #333 !important;
  color: #ffffff !important;
  border: 1px solid #3e3e40 !important;
}

.separator-line {
  border-top: 1px solid var(--line-2);
  margin: 2px -20px;
}

// 请求次数输入框样式
.request-count-input {
  background: #ffffff;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 6px 12px;
  color: #333;
  font-size: 16px;
  width: 280px;
  height: 30px;
  margin-left: 15px;
  transition: border-color 0.2s ease;

  &::placeholder {
    font-size: 13px;
  }
}

.request-count-input:focus {
  outline: none;
  border-color: var(--brand-1);
  box-shadow: 0 0 0 2px rgba(38, 128, 236, 0.1);
}

.request-count-input:hover {
  border-color: #bbb;
}

// 种子值输入框样式
.seed-input {
  background: #3e3e3e !important;
  border: 1px solid #3e3e3e;
  border-radius: 4px;
  padding: 6px 12px;
  color: #fff;
  font-size: 16px;
  width: 200px;
  height: 30px;
  margin-left: 28px;
  transition: border-color 0.2s ease;

  &::-webkit-outer-spin-button {
    // -webkit-appearance: none;
    background: var(#fff);
  }
  &::-webkit-inner-spin-button {
    // -webkit-appearance: none;
  }
}

.seed-input:focus {
  outline: none;
  border-color: var(--brand-1);
  box-shadow: 0 0 0 2px rgba(38, 128, 236, 0.1);
}

.seed-input:hover {
  border-color: #676666;
}

.seed-input:disabled {
  background: #3e3e3e !important;
  color: #999;
  cursor: not-allowed;
}

// 复选框样式调整
:deep(.checkbox-root) {
  background: white !important;
  border: 1px solid #ddd !important;
  width: 16px !important;
  height: 16px !important;
}

:deep(.checkbox-root[data-state='checked']) {
  background: #2680ec !important;
  border-color: #2680ec !important;
}

:deep(.checkbox-indicator) {
  background: transparent !important;
  color: white !important;
}

:deep(.checkbox-indicator[data-state='checked']) {
  background: transparent !important;
  color: white !important;
}
</style>
