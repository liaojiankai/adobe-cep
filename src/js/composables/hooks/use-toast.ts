import { type App as VueApp, createApp } from 'vue';

import ToastComponent from '@/components/toast.vue';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastInstance {
  id: string;
  app: VueApp;
  container: HTMLElement;
}

const toastInstances = new Map<string, ToastInstance>();
let toastIdCounter = 0;
let toastContainer: HTMLElement | null = null;

// 创建全局 Toast 容器
function createToastContainer() {
  if (toastContainer) return toastContainer;

  toastContainer = document.createElement('div');
  toastContainer.className =
    'fixed top-6 left-1/2 transform -translate-x-1/2 flex flex-col gap-2 m-0 list-none z-[2147483647] outline-none';
  document.body.appendChild(toastContainer);

  return toastContainer;
}

export function useToast() {
  const removeToast = (id: string) => {
    const instance = toastInstances.get(id);
    if (instance) {
      // 卸载 Vue 应用
      instance.app.unmount();

      // 移除 DOM 元素
      if (instance.container.parentNode) {
        instance.container.parentNode.removeChild(instance.container);
      }

      // 从 Map 中删除实例
      toastInstances.delete(id);

      // 如果没有 toast 了，移除整个容器
      if (toastInstances.size === 0 && toastContainer) {
        document.body.removeChild(toastContainer);
        toastContainer = null;
      }
    }
  };

  const addToast = (toast: Omit<Toast, 'id'>): string => {
    const id = `toast-${++toastIdCounter}`;
    const newToast: Toast = {
      id,
      duration: 1000, // 默认1秒后消失
      ...toast,
    };

    // 确保容器存在
    const container = createToastContainer();

    // 创建 Toast 容器元素
    const toastElement = document.createElement('div');
    container.appendChild(toastElement);

    // 创建 Vue 应用实例
    const app = createApp(ToastComponent, {
      toast: newToast,
      onClose: () => removeToast(id),
    });

    // 挂载应用
    app.mount(toastElement);

    // 存储实例信息
    toastInstances.set(id, {
      id,
      app,
      container: toastElement,
    });

    // 自动移除 toast
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }

    return id;
  };

  const clearAllToasts = () => {
    toastInstances.forEach(instance => {
      instance.app.unmount();
      if (instance.container.parentNode) {
        instance.container.parentNode.removeChild(instance.container);
      }
    });
    toastInstances.clear();

    if (toastContainer) {
      document.body.removeChild(toastContainer);
      toastContainer = null;
    }
  };

  // 便捷方法
  const toast = (
    message: string,
    type: ToastType = 'info',
    options?: Partial<Toast>
  ) => {
    return addToast({
      type,
      message,
      ...options,
    });
  };

  const success = (message: string, options?: Partial<Toast>) => {
    return toast(message, 'success', options);
  };

  const error = (message: string, options?: Partial<Toast>) => {
    return toast(message, 'error', options);
  };

  const warning = (message: string, options?: Partial<Toast>) => {
    return toast(message, 'warning', options);
  };

  const info = (message: string, options?: Partial<Toast>) => {
    return toast(message, 'info', options);
  };

  return {
    addToast,
    removeToast,
    clearAllToasts,
    toast,
    success,
    error,
    warning,
    info,
  };
}
