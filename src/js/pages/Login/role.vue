<script setup lang="ts">
import { RadioGroupIndicator, RadioGroupItem, RadioGroupRoot } from 'reka-ui';

import { queryRoles } from '@/services/model_server';

const radioStateSingle = ref('default');

const roles = ref([
  '鞋设计师鞋设计师',
  '服设计师服设计师',
  '配设计师配设计师',
  '商品运营设计师商品运营设计师',
]);

onMounted(async () => {
  alert('role.vue onMounted');
  const res = await queryRoles();
  console.log(res);
});
</script>

<template>
  <RadioGroupRoot
    v-model="radioStateSingle"
    class="flex gap-2.5 flex-wrap"
    default-value="default"
    aria-label="View density"
  >
    <template v-for="value in roles" :key="value">
      <div class="flex items-center">
        <RadioGroupItem
          id="r1"
          class="bg-white w-[1.125rem] h-[1.125rem] rounded-full border data-[active=true]:border-stone-700 data-[active=true]:bg-stone-700 dark:data-[active=true]:bg-white shadow-sm focus:shadow-[0_0_0_2px] focus:shadow-stone-700 outline-none cursor-default"
          :value="value"
        >
          <RadioGroupIndicator
            class="flex items-center justify-center w-full h-full relative after:content-[''] after:block after:w-2 after:h-2 after:rounded-[50%] after:bg-stone-700"
          />
        </RadioGroupItem>
        <label class="cursor-pointer text-sm leading-none pl-[15px]" for="r1">
          {{ value }}
        </label>
      </div>
    </template>
  </RadioGroupRoot>
</template>
