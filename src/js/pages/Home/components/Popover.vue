<script setup lang="ts">
import {
  PopoverArrow,
  PopoverContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
} from 'reka-ui';

import { Icon } from '@/components';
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
    <PopoverTrigger class="" aria-label="Update dimensions">
      <slot></slot>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        side="bottom"
        prioritize-position
        :collision-padding="{ top: 10, right: 20 }"
        class="z-30 popover-common-params"
      >
        <div class="flex flex-col gap-3 text-text-1 text-base relative pt-20">
          <div class="title-container-common">
            <p class="title-text-common">常用参数</p>
          </div>

          <!-- 请求次数部分 -->
          <div class="label-container-request-count">
            <label class="label-text-request-count" for="requestCount"
              >请求次数:</label
            >
          </div>
          <div class="input-container-request-count-new">
            <!-- <input
              id="requestCount"
              v-model="requestCount"
              class="input-request-count-new"
            /> -->
            <Number
              v-model="requestCount"
              :min="0"
              :max="10"
              class="input-request-count-new"
            />
          </div>

          <!-- 种子值部分 -->
          <div v-if="hasSeed" class="seed-container">
            <!-- 种子值标签和复选框 -->
            <div class="seed-label-row">
              <label class="seed-label" for="seed">种子值:</label>
              <div class="seed-checkbox-container">
                <input
                  v-model="isRandom"
                  type="checkbox"
                  class="seed-checkbox"
                />
                <span class="seed-fixed-text">固定</span>
              </div>
            </div>
            <!-- 种子值输入框和随机按钮 -->
            <div class="seed-input-row">
              <div class="seed-input-box">
                <!-- <input
                  id="seed"
                  v-model="seed"
                  :disabled="isRandom"
                  class="seed-input-field"
                  type="number"
                  min="0"
                /> -->
                <Number
                  v-model="seed"
                  :disabled="isRandom"
                  :min="0"
                  :max="2147483647"
                  class="seed-input-field"
                />
              </div>
              <div class="seed-random-container">
                <Icon
                  name="Random2"
                  class="cursor-pointer text-text-2 hover:text-text-1 transition-colors"
                  @click="handleRandomSeed"
                />
              </div>
            </div>
          </div>

          <!-- 状态按钮部分 -->
          <div class="status-container">
            <label class="status-label">取消:</label>
            <div class="status-buttons-container flex justify-end">
              <!-- <button
                class="status-btn status-btn-no-border"
                @click="handleRemoveActiveTask"
              >
                <Icon name="Minus" class="status-btn-icon" />
                <span>取消</span>
              </button> -->
              <button
                class="status-btn status-btn-dark"
                @click="handleRemoveActiveTask"
              >
                <Icon name="Refresh" class="status-btn-icon" />
                <span>激活</span>
              </button>
              <button
                class="status-btn status-btn-dark"
                @click="handleRemoveQueuedTask"
              >
                <Icon name="Clock" class="status-btn-icon" />
                <span>排队</span>
              </button>
              <button
                class="status-btn status-btn-dark"
                @click="handleRemovePaddingTask"
              >
                <Icon name="More2" class="status-btn-icon" />
                <span>全部</span>
              </button>
            </div>
          </div>

          <!-- 分隔线 -->
          <div class="separator-line"></div>

          <!-- Logout 按钮 -->
          <button class="btn-logout" @click="handleSignout">
            <span class="btn-logout-text">Logout</span>
          </button>
        </div>

        <PopoverArrow class="fill-fill-3 stroke-fill-3" />
      </PopoverContent>
    </PopoverPortal>
  </PopoverRoot>
</template>

<style lang="scss" scoped></style>
