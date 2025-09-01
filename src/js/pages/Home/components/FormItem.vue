<script lang="ts" setup>
import { Icon } from '@/components';
import { IconName } from '@/components/icon';

type Props = {
  label: string;
  tooltip?: string;
  icon?: IconName;
  error?: string;
};

withDefaults(defineProps<Props>(), {});
</script>

<template>
  <div class="mb-2 flex min-h-8 items-start">
    <!-- 带搜索的单选 -->
    <div
      class="flex items-center gap-1 w-[120px] min-h-8"
      style="flex: 0 0 120px"
    >
      <slot name="tooltip">
        <template v-if="tooltip">
          <Icon
            :name="icon!"
            :title="tooltip"
            class="size-[12px] mt-[1px] cursor-pointer"
          />
        </template>
      </slot>
      <slot name="label">
        <div class="line-clamp-1 pr-2 max-w-24 inline-block truncate">
          {{ label }}
        </div>
      </slot>
    </div>
    <slot></slot>
  </div>
  <div v-if="error" class="pl-[120px] pb-2 text-error">
    {{ error }}
  </div>
</template>
