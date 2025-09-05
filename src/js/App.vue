<script setup lang="ts">
import '@/components/icon';
import '@/constants';
import '@/index.scss';

import { subscribeBackgroundColor } from '@lib/utils/bolt';
import { useAppStore, useAuthStore } from '@stores/index';
import { useRouter } from 'vue-router';

import { handleUnauthorized } from '@/router/auth';
import { ITheme } from '@/stores/app';

import Toast from './components/toast.vue';

const authStore = useAuthStore();
const appStore = useAppStore();
const router = useRouter();

const themes: Record<string, ITheme> = {
  'rgb(240, 240, 240)': 'light',
  'rgb(184, 184, 184)': 'light',
  'rgb(83, 83, 83)': 'dark',
  'rgb(50, 50, 50)': 'dark',
};
handleUnauthorized(() => {
  authStore.logout();
  router.push({ name: 'Login' });
});

onMounted(() => {
  // authStore.initializeAuth();

  // Subscribe to background color changes
  if (window.cep) {
    subscribeBackgroundColor((color: string) => {
      appStore.setTheme(themes[color]);
    });
  }
});
</script>

<template>
  <Toast />
  <div
    class="app r h-full text-sm text-text-1 min-h-[100vh] bg-fill-2"
    :class="appStore.theme"
  >
    <!-- :style="{ backgroundColor: appStore.bgColor }" -->
    <div class="app-content">
      <router-view />
    </div>
  </div>
</template>

<style lang="scss"></style>
