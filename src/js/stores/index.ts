import { createPinia } from 'pinia';
import piniaPluginPersistedState from 'pinia-plugin-persistedstate';

// Export all stores from this index file
export { useAppStore } from './app';
export { useAuthStore } from './auth';
export { useCepStore } from './cep';
export { useTaskStore } from './task';

export const pinia = createPinia();

export const createStores = (app: any) => {
  app.use(pinia);
  pinia.use(piniaPluginPersistedState);
};
