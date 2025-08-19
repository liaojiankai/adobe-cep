<script setup lang="ts">
import { useAttrs } from 'vue';

import { type IconName, Icons } from './icon';

type Props = {
  name: IconName;
};

const props = withDefaults(defineProps<Props>(), {});

const attrs = useAttrs();
</script>

<template>
  <img class="size-4" :src="Icons[props.name]" v-bind="attrs" />
</template>
