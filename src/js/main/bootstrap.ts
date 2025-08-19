import '@/assets/styles/index.scss';

import { initBolt } from '@lib/utils/bolt';
import { createApp } from 'vue';

import App from '@/App.vue';
import { createRouter } from '@/router';
import { createStores } from '@/stores';

async function bootstrap() {
  initBolt();
  const app = createApp(App);

  createRouter(app);
  createStores(app);

  app.mount('#app');
}

export { bootstrap };
