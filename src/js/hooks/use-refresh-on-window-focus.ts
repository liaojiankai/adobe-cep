import { onMounted, onUnmounted } from 'vue';

/**
 * 检查浏览器是否支持 Page Visibility API
 */
const hasPageVisibilitySupport = () => {
  return (
    typeof document !== 'undefined' &&
    ('visibilityState' in document || 'webkitVisibilityState' in document)
  );
};

/**
 * 获取当前页面可见性状态（兼容 Safari 低版本）
 */
const getVisibilityState = (): string => {
  if (typeof document === 'undefined') return 'visible';

  // 标准 API
  if ('visibilityState' in document) {
    return document.visibilityState;
  }

  // Safari 7-9 需要 webkit 前缀
  if ('webkitVisibilityState' in document) {
    return (document as any).webkitVisibilityState;
  }

  // 降级方案：假设页面可见
  return 'visible';
};

/**
 * 监听页面重新获得焦点（window focus），触发回调
 * 兼容 Safari 低版本
 * @param callback 回调函数
 */
export function useRefreshOnWindowFocus(callback: () => void) {
  let isPageVisible = true;
  let lastFocusTime = 0;

  // 标准的可见性检查
  const checkVisibility = (): boolean => {
    const state = getVisibilityState();
    return state === 'visible';
  };

  // 处理页面可见性变化
  const handleVisibilityChange = () => {
    const wasVisible = isPageVisible;
    isPageVisible = checkVisibility();

    console.log(`>>>> visibility changed: ${wasVisible} -> ${isPageVisible}`);

    // 从不可见变为可见时触发回调
    if (!wasVisible && isPageVisible) {
      callback();
    }
  };

  // 处理窗口获得焦点
  const handleWindowFocus = () => {
    const currentTime = Date.now();

    // 防抖：避免短时间内重复触发
    if (currentTime - lastFocusTime < 100) {
      return;
    }
    lastFocusTime = currentTime;

    console.log('>>>> window focus');

    // 如果支持 Page Visibility API，优先使用
    if (hasPageVisibilitySupport()) {
      if (checkVisibility()) {
        callback();
      }
    } else {
      // 降级方案：直接执行回调
      callback();
    }
  };

  onMounted(() => {
    // 初始化页面可见性状态
    isPageVisible = checkVisibility();

    // 监听窗口焦点事件
    window.addEventListener('focus', handleWindowFocus);

    // 监听页面可见性变化（如果支持）
    if (hasPageVisibilitySupport()) {
      // 标准事件
      if ('visibilitychange' in document) {
        document.addEventListener('visibilitychange', handleVisibilityChange);
      }
      // Safari 7-9 webkit 前缀事件
      else if ('webkitvisibilitychange' in document) {
        document.addEventListener(
          'webkitvisibilitychange',
          handleVisibilityChange
        );
      }
    }

    // Safari 低版本的额外兼容：监听页面隐藏/显示事件
    if (typeof window.addEventListener === 'function') {
      window.addEventListener('pageshow', handleWindowFocus);
      window.addEventListener('pagehide', () => {
        isPageVisible = false;
      });
    }
  });

  onUnmounted(() => {
    // 清理所有事件监听器
    window.removeEventListener('focus', handleWindowFocus);

    if (hasPageVisibilitySupport()) {
      if ('visibilitychange' in document) {
        document.removeEventListener(
          'visibilitychange',
          handleVisibilityChange
        );
      } else if ('webkitvisibilitychange' in document) {
        document.removeEventListener(
          'webkitvisibilitychange',
          handleVisibilityChange
        );
      }
    }

    // 清理额外的兼容事件
    if (typeof window.removeEventListener === 'function') {
      window.removeEventListener('pageshow', handleWindowFocus);
      window.removeEventListener('pagehide', () => {
        isPageVisible = false;
      });
    }
  });

  // 返回当前可见性状态检查函数，供外部使用
  return {
    isVisible: () => checkVisibility(),
    isSupported: () => hasPageVisibilitySupport(),
  };
}
