<script setup lang="ts">
import { evalTS } from '@lib/utils/bolt';

import { Icon } from '@/components';
import { useToast } from '@/composables';
// import { Icon, Image } from '@/components';
import { DOWN_FOLDER } from '@/constants';
import { placedImage } from '@/ipc';
import { downloadImage, downloadTmpImage } from '@/services/file';
import { copyToClipboard } from '@/utils';

// import { copyToClipboard } from '@/services/node';
import HoverCard from './HoverCard.vue';
import ImageUse from './ImageUse.vue';

type Props = {
  src: string;
  item: Record<string, any>;
  resultItem: Record<string, any>;
};

interface Emits {
  (e: 'preview', src: string): void;
}
const emit = defineEmits<Emits>();

const props = withDefaults(defineProps<Props>(), {});
const handleEmitPreview = (src: string) => {
  emit('preview', src);
};
const loading = ref(false);
const open = ref(false);

const handleUseImageInApp = async (url: string) => {
  if (loading.value) return;
  loading.value = true;

  const localUrl = await downloadTmpImage(url);
  placedImage(localUrl);
  loading.value = false;
  open.value = false;
};

const onCopyPrompt = async () => {
  try {
    await copyToClipboard(props.item.prompt || '');
    open.value = false;
    useToast().success('提示词已复制');
  } catch (error) {
    console.error('Copy prompt failed:', error);
    useToast().error('复制失败');
  }
};

const onCopySeed = async () => {
  try {
    await copyToClipboard(props.resultItem.seed.toString());
    open.value = false;
    useToast().success('种子值已复制');
  } catch (error) {
    console.error('Copy seed failed:', error);
    useToast().error('复制失败');
  }
};
const onSaveImage = async () => {
  await downloadImage(props.src);
  useToast().success('图片已保存');
};
const onOpenFolder = () => {
  evalTS('openFolder', DOWN_FOLDER);
  open.value = false;
};
</script>

<template>
  <div class="relative group">
    <div class="image-wrapper">
      <!-- <div
        class="h-20 w-20 flex items-center justify-center cursor-pointer"
        style="flex: 0 0 114px"
        @click="handleUseImageInApp(src)"
      >
        <img
          v-if="src"
          :src="src"
          class="object-contain max-w-[114px] max-h-16"
        />
      </div> -->
      <ImageUse :src="src" @preview="handleEmitPreview" />
      <!-- <Image
        :src="src"
        fit="contain"
        width="60"
        height="60"
        class="constrained-image"
      /> -->
    </div>
    <div class="hidden group-hover:block" :class="{ '!block': open }">
      <div class="absolute bottom-1 right-1 w-full flex justify-end gap-1.5">
        <div
          class="flex-center gap-1 bg-fill-4 min-w-16 px-2 py-1 rounded-xs cursor-pointer"
          @click="handleUseImageInApp(src)"
        >
          <Icon v-if="!loading" name="Gou" />
          <span>{{ loading ? '下载中...' : '应用' }}</span>
        </div>
        <HoverCard
          v-model:open="open"
          :data="props.item"
          @copy-prompt="onCopyPrompt"
          @copy-seed="onCopySeed"
          @save-image="onSaveImage"
          @open-folder="onOpenFolder"
        >
          <div
            class="flex-center gap-1 bg-fill-4 py-1 w-6 rounded-xs cursor-pointer"
          >
            <Icon name="More" />
          </div>
        </HoverCard>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.image-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  width: 114px;
  height: 64px;
  background: #fff;
  border-radius: 4px;
}

.constrained-image {
  max-width: 100%;
  max-height: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
}
</style>
