import { type App, createApp, type DirectiveBinding } from 'vue';

import Loading from './loading.vue';

// 创建 loading 指令
export const vLoading = {
  mounted(el: HTMLElement, binding: DirectiveBinding<boolean>) {
    if (binding.value) {
      addLoading(el);
    }
  },
  updated(el: HTMLElement, binding: DirectiveBinding<boolean>) {
    if (binding.value !== binding.oldValue) {
      if (binding.value) {
        addLoading(el);
      } else {
        removeLoading(el);
      }
    }
  },
  unmounted(el: HTMLElement) {
    removeLoading(el);
  },
};

// 添加 loading 到元素
function addLoading(el: HTMLElement) {
  // 避免重复添加
  if (el.querySelector('.v-loading-container')) {
    return;
  }

  // 确保元素有相对定位
  const originalPosition = getComputedStyle(el).position;
  if (originalPosition === 'static') {
    el.style.position = 'relative';

    el.dataset.originalPosition = 'static';
  }

  // 创建 loading 容器
  const loadingContainer = document.createElement('div');
  loadingContainer.className = 'v-loading-container';

  // 创建 Vue 应用实例并挂载 Loading 组件
  const loadingApp = createApp(Loading);
  loadingApp.mount(loadingContainer);

  // 将容器添加到目标元素
  el.appendChild(loadingContainer);

  // 保存引用以便后续移除
  (el as any).__loadingApp = loadingApp;
  (el as any).__loadingContainer = loadingContainer;
}

// 从元素移除 loading
function removeLoading(el: HTMLElement) {
  const loadingApp = (el as any).__loadingApp;
  const loadingContainer = (el as any).__loadingContainer;

  if (loadingApp && loadingContainer) {
    // 卸载 Vue 应用
    loadingApp.unmount();

    // 移除容器 - 使用更安全的 remove() 方法
    if (loadingContainer && loadingContainer.parentNode === el) {
      loadingContainer.remove();
    }

    // 恢复原始定位
    if (el.dataset.originalPosition === 'static') {
      el.style.position = 'static';
      delete el.dataset.originalPosition;
    }

    // 清理引用
    delete (el as any).__loadingApp;
    delete (el as any).__loadingContainer;
  }
}

export const useVLoading = (app: App) => {
  app.directive('loading', vLoading);
};
