import '@/assets/styles/index.scss';

import * as AntdIcons from '@ant-design/icons-vue';
import { initBolt } from '@lib/utils/bolt';
import { createApp } from 'vue';

import App from '@/App.vue';
import { createRouter } from '@/router';
import { createStores } from '@/stores';

async function bootstrap() {
  initBolt();
  const app = createApp(App);

  // 全局注册所有 Ant Design 图标
  Object.keys(AntdIcons).forEach((key) => {
    app.component(key, (AntdIcons as any)[key]);
  });

  createRouter(app);
  createStores(app);

  app.mount('#app');
}

export { bootstrap };
