import { useCepStore } from '@/stores';

type Options = {
  label: string;
  value: any;
  [KEY: string]: any;
};
export const useLayerOptions = () => {
  const cepStore = useCepStore();

  const { layers } = storeToRefs(cepStore);
  const tempOptions = ref<any[]>([]);

  const layerOptions = computed(() => [...layers.value, ...tempOptions.value]);

  const addTemplateOptions = (data: Options) => {
    const index = tempOptions.value.findIndex(
      item => item.value === data.value
    );
    if (index === -1) {
      tempOptions.value.push({
        ...data,
        isCanvas: false,
      });
    }
  };

  const removeTemplateOptions = (val: string) => {
    tempOptions.value = tempOptions.value.filter(item => item.value !== val);
  };

  const updateLayer = () => {
    cepStore.fetchLayer();
  };

  onMounted(() => {
    cepStore.fetchLayer();
  });

  return {
    layerOptions,
    updateLayer,
    addTemplateOptions,
    removeTemplateOptions,
  };
};
