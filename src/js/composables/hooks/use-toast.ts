import { reactive } from 'vue';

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

interface ToastState {
  toasts: Toast[];
}

const state = reactive<ToastState>({
  toasts: [],
});

let toastIdCounter = 0;

export function useToast() {
  const addToast = (toast: Omit<Toast, 'id'>): string => {
    const id = `toast-${++toastIdCounter}`;
    const newToast: Toast = {
      id,
      duration: 1000, // 默认5秒后消失
      ...toast,
    };

    state.toasts.push(newToast);

    // 自动移除 toast
    if (newToast.duration && newToast.duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, newToast.duration);
    }

    return id;
  };

  const removeToast = (id: string) => {
    const index = state.toasts.findIndex(toast => toast.id === id);
    if (index > -1) {
      state.toasts.splice(index, 1);
    }
  };

  const clearAllToasts = () => {
    state.toasts.length = 0;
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
    toasts: state.toasts,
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
