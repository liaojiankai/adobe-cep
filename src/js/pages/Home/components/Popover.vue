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

type Props = {
  hasSeed?: boolean;
};

withDefaults(defineProps<Props>(), {});

const taskStore = useTaskStore();
const isRandom = ref(true);
const router = useRouter();
const authStore = useAuthStore();
const seed = ref<number>(genNumber());
const requestCount = ref<number>(1);

function genNumber() {
  return generateSeed();
}

watch(
  () => isRandom.value,
  flag => {
    if (flag) {
      // const num = genNumber();
      // seed.value = num;
    }
  }
);

const handleSignout = () => {
  // 执行登出操作
  authStore.logout();
  taskStore.clear();
  // 重定向到登录页面
  router.push('/login');
};

const handleRemoveActiveTask = () => {
  taskStore.removeActiveTask();
};
const handleRemoveQueuedTask = () => {
  taskStore.removeQueuedTask();
};
const handleRemovePaddingTask = () => {
  taskStore.removePaddingTask();
};

// watch(
//   () => requestCount.value,
//   val => {
//     if (val > 10) {
//       requestCount.value = 10;
//     } else if (val < 1) {
//       requestCount.value = 1;
//     }
//   }
// );

function checkCount() {
  if (requestCount.value > 10) {
    requestCount.value = 10;
  } else if (requestCount.value < 1) {
    requestCount.value = 1;
  }
}

defineExpose({
  getData: () => ({
    seed: seed.value,
    requestCount: requestCount.value,
  }),
});
</script>

<template>
  <PopoverRoot>
    <PopoverTrigger class="" aria-label="Update dimensions">
      <slot></slot>
    </PopoverTrigger>
    <PopoverPortal>
      <PopoverContent
        side="bottom"
        prioritize-position
        :collision-padding="{ top: 10, right: 20 }"
        class="z-30 rounded-sm p-5 bg-fill-3"
      >
        <div class="flex flex-col gap-2.5 text-text-1 text-base">
          <p class="font-semibold mb-2">常用参数</p>
          <div class="flex gap-2">
            <fieldset class="flex items-center gap-2 w-full">
              <label class="w-20" for="requestCount"> 请求次数 </label>
              <input
                id="requestCount"
                v-model="requestCount"
                class="rounded-xs h-6 px-2 py-1 text-black w-[80px]"
                type="number"
                :min="1"
                :max="10"
                @blur="checkCount"
              />
            </fieldset>
          </div>
          <div v-if="hasSeed" class="flex gap-2">
            <fieldset class="flex gap-2 items-center">
              <label class="" for="hasSeed"> 种子值 </label>
              <Checkbox v-model="isRandom" />
              <span>固定</span>
            </fieldset>
            <fieldset class="flex items-center gap-2">
              <label class="" for="seed"> 种子值 </label>
              <input
                id="seed"
                v-model="seed"
                :disabled="isRandom"
                class="rounded-xs h-6 px-2 py-1 text-black w-[120px]"
                defaultValue=""
                type="number"
                min="0"
              />
              <div>
                <Icon
                  name="Random"
                  class="cursor-pointer"
                  @click="seed = genNumber()"
                />
              </div>
            </fieldset>
          </div>

          <div class="mt-1 flex gap-2.5 items-center">
            <div class="w-10">取消</div>
            <button class="btn" @click="handleRemoveActiveTask">
              <Icon name="Forbid" />
              <span>激活</span>
            </button>
            <button class="btn" @click="handleRemoveQueuedTask">
              <Icon name="Forbid" />
              <span>排队</span>
            </button>
            <button class="btn" @click="handleRemovePaddingTask">
              <Icon name="Forbid" />
              <span>全部</span>
            </button>
          </div>

          <div class="flex justify-end">
            <button
              class="text-center btn-danger rounded-xs h-7 w-20"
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
  @apply flex items-center gap-0.5 text-text-2 rounded-sm bg-fill-2 px-3 py-1.5 border border-solid border-line-3 hover:text-text-1;
}
</style>
