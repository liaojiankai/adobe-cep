import { subscribeDocumentAfterActivate } from '@lib/utils/bolt';
import { defineStore } from 'pinia';

import { isCEPEnvironment } from '@/constants';
// import { useRefreshOnWindowFocus } from '@/hooks';
import { getLayers } from '@/ipc';

const canvasOption = {
  label: '当前画布',
  value: '当前画布',
  isCanvas: true,
};

export const useCepStore = defineStore('cep', () => {
  // State
  const layers = ref<any>([]);

  const fetchLayer = async () => {
    if (!isCEPEnvironment) return;

    const _layers = await getLayers();

    const options = _layers
      .filter(layer => layer.visible)
      .map(layer => ({
        label: layer.name,
        value: layer.index,
        isCanvas: true,
      }));
    layers.value = [canvasOption, ...options];
  };

  onMounted(() => {
    if (isCEPEnvironment) {
      subscribeDocumentAfterActivate(() => {
        // console.log('-subscribeDocumentAfterActivate-');
        fetchLayer();
      });

      // subscribeWindowVisibilityChanged(visible => {
      //   if (visible) {
      //     fetchLayer();
      //   }
      // });
    }
  });

  return {
    // State
    layers,

    // Actions
    fetchLayer,
  };
});
