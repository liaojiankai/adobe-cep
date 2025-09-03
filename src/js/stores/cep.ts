import { defineStore } from 'pinia';

import { isCEPEnvironment } from '@/constants';
// import { useRefreshOnWindowFocus } from '@/hooks';
import { getLayers } from '@/ipc';

const canvasOption = {
  label: '当前画布',
  value: -1,
  isCanvas: true,
};

export const useCepStore = defineStore('cep', () => {
  // State
  const layers = ref<any>([]);

  // useRefreshOnWindowFocus(async () => {
  //   console.log('xxxx');
  //   await fetchLayer();
  // });

  watch(
    () => layers.value,
    val => {
      console.log(val);
    }
  );

  const fetchLayer = async () => {
    if (!isCEPEnvironment) return;

    const _layers = await getLayers();

    console.log('_layers: ', _layers);

    const options = _layers
      .filter(layer => layer.visible)
      .map(layer => ({
        label: layer.name,
        value: layer.index,
        isCanvas: true,
      }));
    layers.value = [canvasOption, ...options];
  };

  return {
    // State
    layers,

    // Actions
    fetchLayer,
  };
});
