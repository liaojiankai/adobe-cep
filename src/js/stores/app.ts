import { defineStore } from 'pinia';
import { computed, ref } from 'vue';

export type ITheme = 'light' | 'dark'; // | 'medium-dark' | 'medium-light ';

export const THEMES: Record<string, string> = {
  light: 'rgb(240, 240, 240)',
  // 'medium-gray ': 'rgb(184, 184, 184)',
  dark: 'rgb(83, 83, 83)',
  // 'medium-dark': 'rgb(50, 50, 50)',
};

export const DEFAULT_COLOR = 'rgb(83, 83, 83)';
export const DEFAULT_THEME = 'dark';

export const useAppStore = defineStore('app', () => {
  // State
  const isLoading = ref(false);

  // const themes: Record<string, string> = {
  //   'rgb(240, 240, 240)': 'theme-light-gray',
  //   'rgb(184, 184, 184)': 'theme-medium-gray ',
  //   'rgb(83, 83, 83)': 'theme-dark-gray',
  //   'rgb(50, 50, 50)': 'theme-charcoal',
  // };
  const theme = ref<ITheme>(DEFAULT_THEME);
  // const baColor = ref('rgb(83, 83, 83)');
  // Getters
  const bgColor = computed(() => {
    return THEMES[theme.value] || DEFAULT_COLOR;
  });

  // Actions
  const setLoading = (loading: boolean) => {
    isLoading.value = loading;
  };

  const setTheme = (_theme: ITheme) => {
    theme.value = _theme;
  };

  return {
    // State
    isLoading,
    theme,
    bgColor,

    // Actions
    setLoading,
    setTheme,
  };
});
