import { onMounted, onUnmounted } from 'vue';

/**
 * 监听页面重新获得焦点（window focus），触发回调
 * @param callback 回调函数
 */
export function useRefreshOnWindowFocus(callback: () => void) {
  const handler = () => {
    // 只在窗口聚焦时调用
    if (document.visibilityState === 'visible') {
      console.log('>>>> visible');
      callback();
    }
  };

  onMounted(() => {
    window.addEventListener('focus', handler);
    document.addEventListener('visibilitychange', handler);
  });

  onUnmounted(() => {
    window.removeEventListener('focus', handler);
    document.removeEventListener('visibilitychange', handler);
  });
}
