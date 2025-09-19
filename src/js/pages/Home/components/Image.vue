<script setup lang="ts">
import { evalTS } from '@lib/utils/bolt';

import RunningGif from '@/assets/images/running.gif';
import { Icon } from '@/components';
import { useLayerOptions, useToast } from '@/composables';
// import { Icon, Image } from '@/components';
import { DOWN_FOLDER } from '@/constants';
import { placedImage, useImageInAdobe } from '@/ipc';
import { downloadImage, downloadTmpImage } from '@/services/file';
import { copyToClipboard } from '@/utils';

// import { copyToClipboard } from '@/services/node';
import HoverCard from './HoverCard.vue';

type Props = {
  src: string;
  item: Record<string, any>;
  resultItem: Record<string, any>;
  isActive: boolean;
};

interface Emits {
  (e: 'preview', src: string): void;
}
const emit = defineEmits<Emits>();

const props = withDefaults(defineProps<Props>(), {});

const handlePreview = async (url: string) => {
  if (loading.value) return;

  try {
    loading.value = true;

    const localUrl = await downloadTmpImage(url);
    const result = await useImageInAdobe(localUrl, props.resultItem.id);
    emit('preview', (result as any) ? props.resultItem.id : '');

    loading.value = false;
  } catch (error) {
    console.error('Preview image failed:', error);
    useToast().error(
      '预览失败,请退出隔离模式后重试请退出隔离模式后重试请退出隔离模式后重试请退出隔离模式后重试'
    );
    loading.value = false;
  }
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
  useToast().success('应用成功');
  useLayerOptions().updateLayer();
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
      <div
        class="flex items-center justify-center cursor-pointer"
        style="flex: 0 0 112px"
        @click.stop="() => handlePreview(src)"
      >
        <img
          v-if="src"
          :src="src"
          class="object-contain max-w-[114px] max-h-16"
        />
        <img
          v-if="loading"
          :src="RunningGif"
          class="size-4 absolute top-0.5 left-0.5 rounded-[2px]"
        />
      </div>
      <div
        v-if="isActive"
        class="absolute size-full top-0 bg-black opacity-40 cursor-pointer"
        @click.stop="() => handlePreview(src)"
      ></div>
    </div>
    <div class="hidden" :class="{ '!block': isActive }">
      <div class="absolute bottom-1 right-1 w-full flex justify-end gap-1.5">
        <div
          class="flex-center gap-1 bg-fill-4 min-w-16 px-2 py-1 rounded-xs cursor-pointer"
          @click.stop="handleUseImageInApp(src)"
        >
          <Icon v-if="!loading" name="Gou" />
          <span>{{ loading ? '下载中...' : '应用' }}</span>
        </div>
        <HoverCard
          v-model:open="open"
          :data="{ ...props.item, seed: resultItem.seed }"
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
  width: 112px;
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
