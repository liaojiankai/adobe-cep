<script lang="ts" setup>
import { useImageInAdobe } from '@/ipc';
import { downloadTmpImage } from '@/services/file';

interface Props {
  src: string;
}
interface Emits {
  (e: 'preview', src: string): void;
}
const emit = defineEmits<Emits>();

withDefaults(defineProps<Props>(), {});

const loading = ref(false);

const handleUseImageInApp = async (url: string) => {
  if (loading.value) return;
  loading.value = true;

  const localUrl = await downloadTmpImage(url);
  const result = await useImageInAdobe(localUrl);
  emit('preview', (result as any) ? localUrl : '');

  loading.value = false;
};
</script>

<template>
  <div
    class="h-20 w-20 flex items-center justify-center cursor-pointer"
    style="flex: 0 0 114px"
    @click="handleUseImageInApp(src)"
  >
    <img v-if="src" :src="src" class="object-contain max-w-[114px] max-h-16" />
  </div>
</template>
